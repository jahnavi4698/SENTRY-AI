"""
Basic LSTM Baseline Model
SENTRY AI IEEE Research Evaluation Framework

Standard single-layer PyTorch LSTM model trained independently on the same
80/20 train/test benchmark split (seed=42) for 12 epochs.
"""

import time
import torch
import torch.nn as nn
import numpy as np
from torch.utils.data import TensorDataset, DataLoader
from typing import Tuple, Dict, List

def set_seed(seed: int = 42):
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)
    np.random.seed(seed)
    torch.backends.cudnn.deterministic = True

class BasicLSTM(nn.Module):
    def __init__(self, input_dim: int = 20, hidden_dim: int = 32, num_layers: int = 1):
        super(BasicLSTM, self).__init__()
        self.lstm = nn.LSTM(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True
        )
        self.fc = nn.Sequential(
            nn.Linear(hidden_dim, 16),
            nn.ReLU(),
            nn.Linear(16, 1),
            nn.Sigmoid()
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out, _ = self.lstm(x)
        last_out = out[:, -1, :]
        prs_pred = self.fc(last_out) * 100.0  # Scale to 0-100 PRS
        return prs_pred.squeeze(-1)

class LSTMBaseline:
    def __init__(self, input_dim: int = 20, hidden_dim: int = 32, num_layers: int = 1, seed: int = 42):
        self.seed = seed
        set_seed(seed)
        self.model = BasicLSTM(input_dim=input_dim, hidden_dim=hidden_dim, num_layers=num_layers)
        self.fitted = False
        self.train_loss_history: List[float] = []
        self.val_loss_history: List[float] = []

    def fit(self, train_X: torch.Tensor, train_Y: torch.Tensor, val_X: torch.Tensor, val_Y: torch.Tensor, epochs: int = 3, batch_size: int = 512, lr: float = 1e-3):
        """
        Trains the Basic LSTM baseline and records training/validation loss per epoch.
        """
        set_seed(self.seed)
        
        # Prepare targets (using target index 2: +30s horizon)
        if train_Y.ndim == 2:
            train_target = train_Y[:, 2]
            val_target = val_Y[:, 2]
        else:
            train_target = train_Y
            val_target = val_Y

        train_dataset = TensorDataset(train_X, train_target)
        val_dataset = TensorDataset(val_X, val_target)

        train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
        val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False)

        optimizer = torch.optim.Adam(self.model.parameters(), lr=lr)
        criterion = nn.MSELoss()

        self.train_loss_history = []
        self.val_loss_history = []

        print(f"[BASIC LSTM BASELINE] Training for {epochs} epochs...")
        for epoch in range(1, epochs + 1):
            self.model.train()
            train_loss = 0.0
            for bx, by in train_loader:
                optimizer.zero_grad()
                out = self.model(bx)
                loss = criterion(out, by)
                loss.backward()
                optimizer.step()
                train_loss += loss.item() * bx.size(0)

            train_loss /= len(train_loader.dataset)

            self.model.eval()
            val_loss = 0.0
            with torch.no_grad():
                for bx, by in val_loader:
                    out = self.model(bx)
                    loss = criterion(out, by)
                    val_loss += loss.item() * bx.size(0)

            val_loss /= len(val_loader.dataset)

            self.train_loss_history.append(round(float(train_loss), 4))
            self.val_loss_history.append(round(float(val_loss), 4))

        self.fitted = True

    def predict(self, test_X: torch.Tensor) -> Tuple[np.ndarray, float]:
        """
        Predicts continuous PRS and measures average inference latency per sequence in milliseconds.
        """
        if not self.fitted:
            raise RuntimeError("LSTMBaseline must be fitted before calling predict.")

        self.model.eval()
        start_time = time.time()
        with torch.no_grad():
            preds = self.model(test_X).cpu().numpy()
        total_time_sec = time.time() - start_time

        avg_latency_ms = (total_time_sec / len(test_X)) * 1000.0
        preds = np.clip(preds, 0.0, 100.0)
        return preds, avg_latency_ms
