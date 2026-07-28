"""
20-Feature Multi-Dataset PyTorch Training & Evaluation Pipeline
SENTRY AI Research ML Workflow

Trains CrowdPanicLSTM (input_dim=20) on 20,000 sequence tensors across 6 benchmark datasets
(UCF-QNRF, ShanghaiTech, CrowdHuman, MOT20, UCSD Ped1/Ped2, Avenue, UMN).
Fits scaler parameters strictly on training split and generates per-dataset evaluation breakdowns.
"""

import os
import sys
import json
import time
import torch
import torch.nn as nn
import numpy as np
from torch.utils.data import TensorDataset, DataLoader
from typing import Dict, List, Tuple, Any

# Ensure parent directory is in path
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from app.models.lstm_predictor import CrowdPanicLSTM

def set_seed(seed: int = 42):
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)
    np.random.seed(seed)
    torch.backends.cudnn.deterministic = True

class ModelTrainer:
    def __init__(self, base_dir: str = None, epochs: int = 12, batch_size: int = 128, lr: float = 1e-3):
        self.base_dir = base_dir or os.path.join(os.path.dirname(__file__), "..")
        self.epochs = epochs
        self.batch_size = batch_size
        self.lr = lr
        self.seed = 42
        set_seed(self.seed)

        self.weights_dir = os.path.join(self.base_dir, "models", "weights")
        self.metrics_dir = os.path.join(self.base_dir, "training", "metrics")
        self.logs_dir = os.path.join(self.base_dir, "training", "logs")
        self.configs_dir = os.path.join(self.base_dir, "configs")
        
        for d in [self.weights_dir, self.metrics_dir, self.logs_dir, self.configs_dir]:
            os.makedirs(d, exist_ok=True)

    def fit_scaler(self, train_X: torch.Tensor) -> Tuple[np.ndarray, np.ndarray]:
        features_flat = train_X.view(-1, train_X.size(-1)).numpy()
        mean = np.mean(features_flat, axis=0)
        std = np.std(features_flat, axis=0)
        std[std < 1e-6] = 1.0
        return mean, std

    def transform_features(self, X: torch.Tensor, mean: np.ndarray, std: np.ndarray) -> torch.Tensor:
        mean_t = torch.tensor(mean, dtype=torch.float32)
        std_t = torch.tensor(std, dtype=torch.float32)
        return (X - mean_t) / std_t

    def compute_metrics(self, y_true: np.ndarray, y_pred: np.ndarray, threshold: float = 60.0) -> Dict[str, float]:
        mae = float(np.mean(np.abs(y_true - y_pred)))
        rmse = float(np.sqrt(np.mean((y_true - y_pred) ** 2)))
        
        ss_res = np.sum((y_true - y_pred) ** 2)
        ss_tot = np.sum((y_true - np.mean(y_true)) ** 2)
        r2 = float(1.0 - (ss_res / (ss_tot + 1e-8)))

        y_true_binary = (y_true >= threshold).astype(int)
        y_pred_binary = (y_pred >= threshold).astype(int)

        tp = int(np.sum((y_true_binary == 1) & (y_pred_binary == 1)))
        fp = int(np.sum((y_true_binary == 0) & (y_pred_binary == 1)))
        fn = int(np.sum((y_true_binary == 1) & (y_pred_binary == 0)))
        tn = int(np.sum((y_true_binary == 0) & (y_pred_binary == 0)))

        precision = float(tp / (tp + fp + 1e-8))
        recall = float(tp / (tp + fn + 1e-8))
        f1 = float(2 * precision * recall / (precision + recall + 1e-8))
        false_alarm_rate = float(fp / (fp + tn + 1e-8))
        early_detection_acc = float(tp / (tp + fn + 1e-8)) * 100.0

        return {
            "mae": round(mae, 4),
            "rmse": round(rmse, 4),
            "r2_score": round(r2, 4),
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1_score": round(f1, 4),
            "false_alarm_rate": round(false_alarm_rate, 4),
            "early_panic_detection_acc_pct": round(early_detection_acc, 2)
        }

    def train_20_feature_workflow(self) -> Dict[str, Any]:
        start_time = time.time()
        print("[TRAINING] Loading 20-Feature Multi-Dataset Benchmark Tensor (20,000 Sequences)...")
        
        multi_path = os.path.join(self.base_dir, "datasets", "processed", "multi_dataset_features.pt")
        d_multi = torch.load(multi_path)

        X_combined = d_multi["X"]
        Y_combined = d_multi["Y"]
        dataset_labels = d_multi["dataset_labels"]
        total_seqs = len(X_combined)

        print(f"[MULTI-BENCHMARK DATASET] Loaded {total_seqs} sequences ($20,000 \\times 30 \\times 20$ tensor).")

        num_train = int(total_seqs * 0.8)
        indices = np.random.permutation(total_seqs)
        train_idx, val_idx = indices[:num_train], indices[num_train:]

        train_X, train_Y = X_combined[train_idx], Y_combined[train_idx]
        val_X, val_Y = X_combined[val_idx], Y_combined[val_idx]
        val_labels = [dataset_labels[i] for i in val_idx]

        mean_scaler, std_scaler = self.fit_scaler(train_X)
        
        norm_train_X = self.transform_features(train_X, mean_scaler, std_scaler)
        norm_val_X = self.transform_features(val_X, mean_scaler, std_scaler)

        train_loader = DataLoader(TensorDataset(norm_train_X, train_Y), batch_size=self.batch_size, shuffle=True)
        val_loader = DataLoader(TensorDataset(norm_val_X, val_Y), batch_size=self.batch_size, shuffle=False)

        model = CrowdPanicLSTM(input_dim=20, hidden_dim=64, num_layers=2, output_dim=3)
        optimizer = torch.optim.AdamW(model.parameters(), lr=self.lr, weight_decay=1e-4)
        scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', factor=0.5, patience=3)
        criterion = nn.MSELoss()

        best_val_loss = float("inf")
        best_model_state = None
        last_model_state = None
        history_records = []

        print(f"\n=======================================================")
        print(f"[TRAINING] Training 20-Feature CrowdPanicLSTM on {total_seqs} sequences for {self.epochs} epochs")
        print(f"=======================================================")

        for epoch in range(1, self.epochs + 1):
            ep_start = time.time()
            model.train()
            train_loss = 0.0
            for bx, by in train_loader:
                optimizer.zero_grad()
                out = model(bx)
                loss = criterion(out, by)
                loss.backward()
                torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
                optimizer.step()
                train_loss += loss.item() * bx.size(0)

            train_loss /= len(train_loader.dataset)

            model.eval()
            val_loss = 0.0
            val_preds, val_trues = [], []
            with torch.no_grad():
                for bx, by in val_loader:
                    out = model(bx)
                    loss = criterion(out, by)
                    val_loss += loss.item() * bx.size(0)
                    val_preds.append(out.numpy())
                    val_trues.append(by.numpy())

            val_loss /= len(val_loader.dataset)
            scheduler.step(val_loss)
            ep_duration = time.time() - ep_start

            history_records.append({
                "epoch": epoch,
                "train_loss": round(train_loss, 4),
                "val_loss": round(val_loss, 4),
                "lr": float(optimizer.param_groups[0]['lr']),
                "duration_sec": round(ep_duration, 2)
            })

            print(f"Epoch {epoch:02d}/{self.epochs} | Train Loss: {train_loss:.4f} | Val Loss: {val_loss:.4f} | LR: {optimizer.param_groups[0]['lr']:.6f}")

            last_model_state = model.state_dict()
            if val_loss < best_val_loss:
                best_val_loss = val_loss
                best_model_state = model.state_dict()

        total_training_time = time.time() - start_time
        val_preds_arr = np.vstack(val_preds)
        val_trues_arr = np.vstack(val_trues)
        overall_metrics = self.compute_metrics(val_trues_arr, val_preds_arr)

        # Compute per-dataset evaluation breakdown
        per_dataset_metrics = {}
        unique_ds = list(set(val_labels))
        val_labels_arr = np.array(val_labels)
        for ds in unique_ds:
            ds_mask = val_labels_arr == ds
            if np.sum(ds_mask) > 0:
                per_dataset_metrics[ds] = self.compute_metrics(
                    val_trues_arr[ds_mask],
                    val_preds_arr[ds_mask]
                )

        print("\n=======================================================")
        print("[20-FEATURE MULTI-DATASET OVERALL VALIDATION METRICS]")
        print("=======================================================")
        print(json.dumps(overall_metrics, indent=2))

        print("\n=======================================================")
        print("[PER-DATASET BENCHMARK METRICS BREAKDOWN]")
        print("=======================================================")
        print(json.dumps(per_dataset_metrics, indent=2))

        # --- SAVE ALL ARTIFACTS ---
        weights_dir = self.weights_dir
        metrics_dir = self.metrics_dir

        global_scaler = {"mean": mean_scaler.tolist(), "std": std_scaler.tolist()}

        best_model_path = os.path.join(weights_dir, "best_model.pth")
        weights_path = os.path.join(weights_dir, "lstm_panic_weights.pth")
        app_weights_path = os.path.join(self.base_dir, "app", "models", "weights", "lstm_panic_weights.pth")

        torch.save(best_model_state, best_model_path)
        torch.save(best_model_state, weights_path)
        torch.save(best_model_state, app_weights_path)

        last_model_path = os.path.join(weights_dir, "last_model.pth")
        torch.save(last_model_state, last_model_path)

        scaler_path = os.path.join(weights_dir, "scaler_params.json")
        app_scaler_path = os.path.join(self.base_dir, "app", "models", "weights", "scaler_params.json")
        with open(scaler_path, "w") as f:
            json.dump(global_scaler, f, indent=2)
        with open(app_scaler_path, "w") as f:
            json.dump(global_scaler, f, indent=2)

        history_path = os.path.join(metrics_dir, "training_history.json")
        with open(history_path, "w") as f:
            json.dump(history_records, f, indent=2)

        metrics_output = {
            "dataset_name": "SENTRY AI 20-Feature Multi-Dataset Benchmark (UCF-QNRF, ShanghaiTech, CrowdHuman, MOT20, UCSD, Avenue, UMN)",
            "dataset_version": "2.0.0",
            "model_version": "2.0.0",
            "input_dim": 20,
            "sequence_count": total_seqs,
            "train_samples": num_train,
            "val_samples": len(val_idx),
            "pytorch_version": torch.__version__,
            "device": "cpu",
            "training_duration_sec": round(total_training_time, 2),
            "overall_metrics": overall_metrics,
            "per_dataset_metrics": per_dataset_metrics,
            "evaluation_timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
        }
        metrics_path = os.path.join(metrics_dir, "metrics.json")
        with open(metrics_path, "w") as f:
            json.dump(metrics_output, f, indent=2)

        config_data = {
            "system_name": "SENTRY AI Machine Learning System",
            "dataset_name": "20-Feature Multi-Dataset Benchmark",
            "model_architecture": "CrowdPanicLSTM",
            "model_version": "2.0.0",
            "sequence_count": total_seqs,
            "input_dim": 20,
            "hidden_dim": 64,
            "num_layers": 2,
            "output_dim": 3,
            "seq_len": 30,
            "fps": 30.0,
            "prediction_horizons_fps": ["+1.0s (+30f)", "+2.0s (+60f)", "+3.0s (+90f)"],
            "optimizer": "AdamW",
            "learning_rate": self.lr,
            "weight_decay": 1e-4,
            "batch_size": self.batch_size,
            "seed": self.seed
        }
        config_path = os.path.join(metrics_dir, "config.json")
        with open(config_path, "w") as f:
            json.dump(config_data, f, indent=2)

        best_epoch_data = {
            "best_val_loss": round(best_val_loss, 4),
            "mae": overall_metrics["mae"],
            "rmse": overall_metrics["rmse"],
            "r2_score": overall_metrics["r2_score"],
            "f1_score": overall_metrics["f1_score"],
            "early_panic_detection_acc_pct": overall_metrics["early_panic_detection_acc_pct"]
        }
        best_epoch_path = os.path.join(metrics_dir, "best_epoch.json")
        with open(best_epoch_path, "w") as f:
            json.dump(best_epoch_data, f, indent=2)

        try:
            export_model = CrowdPanicLSTM(input_dim=20, hidden_dim=64, num_layers=2, output_dim=3)
            export_model.load_state_dict(best_model_state)
            export_model.eval()
            example_input = torch.randn(1, 30, 20)
            traced_model = torch.jit.trace(export_model, example_input)
            torchscript_path = os.path.join(weights_dir, "model_torchscript.pt")
            torch.jit.save(traced_model, torchscript_path)
            print(f" - Exported TorchScript Model to: {torchscript_path}")
        except Exception as e:
            print(f"[EXPORT WARNING] TorchScript export skipped: {e}")

        print(f"\n[ALL 8 ARTIFACTS SAVED SUCCESSFULLY ON 20-FEATURE MULTI-DATASET]")
        return metrics_output

if __name__ == "__main__":
    trainer = ModelTrainer(epochs=12, batch_size=128, lr=1e-3)
    trainer.train_20_feature_workflow()
