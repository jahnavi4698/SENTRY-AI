import os
import matplotlib
matplotlib.use('Agg')  # Headless non-interactive backend for server/background tasks
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
from typing import Dict, Any, List

# Setup IEEE Publication Typography & Styling
plt.rcParams.update({
    'font.sans-serif': 'DejaVu Sans',
    'font.size': 11,
    'axes.labelsize': 12,
    'axes.titlesize': 13,
    'xtick.labelsize': 10,
    'ytick.labelsize': 10,
    'legend.fontsize': 10,
    'figure.titlesize': 14,
    'figure.autolayout': True
})

PALETTE = {
    "Optical Flow": "#7f7f7f",     # Grey
    "Random Forest": "#ff7f0e",    # Orange
    "XGBoost": "#2ca02c",          # Green
    "Basic LSTM": "#1f77b4",       # Blue
    "SENTRY AI": "#d62728"         # Crimson Red (Proposed Model)
}

MODEL_NAMES = ["Optical Flow", "Random Forest", "XGBoost", "Basic LSTM", "SENTRY AI"]

def ensure_results_dir(results_dir: str):
    os.makedirs(results_dir, exist_ok=True)

def plot_single_bar_metric(
    model_metrics: Dict[str, Dict[str, Any]],
    metric_key: str,
    title: str,
    ylabel: str,
    output_path: str,
    lower_is_better: bool = False,
    is_percentage: bool = False
):
    """
    Generic function to plot IEEE bar chart comparison for a given metric across all 5 models.
    """
    fig, ax = plt.subplots(figsize=(8, 5), dpi=300)
    
    models = [m for m in MODEL_NAMES if m in model_metrics]
    values = [model_metrics[m][metric_key] for m in models]
    colors = [PALETTE[m] for m in models]

    bars = ax.bar(models, values, color=colors, width=0.55, edgecolor='black', linewidth=0.8, alpha=0.9)
    
    ax.set_title(title, fontweight='bold', pad=12)
    ax.set_ylabel(ylabel, fontweight='bold')
    ax.set_xlabel("Models", fontweight='bold', labelpad=8)
    ax.grid(axis='y', linestyle='--', alpha=0.5)

    # Annotate bar values
    y_max = max(values) * 1.15 if values else 1.0
    ax.set_ylim(0, max(y_max, 1.0 if not is_percentage and not lower_is_better and max(values) <= 1.0 else y_max))

    for bar, val in zip(bars, values):
        height = bar.get_height()
        fmt = f"{val:.1f}%" if is_percentage else (f"{val:.4f}" if val < 10 else f"{val:.2f}")
        ax.annotate(
            fmt,
            xy=(bar.get_x() + bar.get_width() / 2, height),
            xytext=(0, 4),
            textcoords="offset points",
            ha='center', va='bottom',
            fontweight='bold', fontsize=9.5
        )

    if lower_is_better:
        ax.text(0.98, 0.95, "Lower is Better (↓)", transform=ax.transAxes,
                ha='right', va='top', fontweight='bold', color='#c0392b',
                bbox=dict(boxstyle='round,pad=0.3', facecolor='#fadbd8', alpha=0.8, edgecolor='#e74c3c'))
    else:
        ax.text(0.98, 0.95, "Higher is Better (↑)", transform=ax.transAxes,
                ha='right', va='top', fontweight='bold', color='#27ae60',
                bbox=dict(boxstyle='round,pad=0.3', facecolor='#d4efdf', alpha=0.8, edgecolor='#2ecc71'))

    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_roc_curves(model_metrics: Dict[str, Dict[str, Any]], output_path: str):
    """
    Plots combined ROC curves for all applicable models on a single IEEE publication-grade graph.
    """
    fig, ax = plt.subplots(figsize=(8.5, 6), dpi=300)

    for m in MODEL_NAMES:
        if m in model_metrics and "fpr" in model_metrics[m] and "tpr" in model_metrics[m]:
            fpr = model_metrics[m]["fpr"]
            tpr = model_metrics[m]["tpr"]
            auc = model_metrics[m]["roc_auc"]
            lw = 2.5 if m == "SENTRY AI" else 1.8
            alpha = 1.0 if m == "SENTRY AI" else 0.85
            ax.plot(fpr, tpr, label=f"{m} (AUC = {auc:.4f})", color=PALETTE[m], linewidth=lw, alpha=alpha)

    ax.plot([0, 1], [0, 1], 'k--', linewidth=1.2, label='Random Baseline (AUC = 0.5000)')
    ax.set_title("Receiver Operating Characteristic (ROC) Curves", fontweight='bold', pad=12)
    ax.set_xlabel("False Positive Rate (1 - Specificity)", fontweight='bold')
    ax.set_ylabel("True Positive Rate (Sensitivity / Recall)", fontweight='bold')
    ax.set_xlim([-0.02, 1.02])
    ax.set_ylim([-0.02, 1.02])
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.legend(loc='lower right', frameon=True, facecolor='white', framealpha=0.95, fontsize=9.5)

    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_sentry_roc_curve(sentry_metrics: Dict[str, Any], output_path: str):
    """
    Plots a dedicated, highly detailed ROC curve for the proposed SENTRY AI architecture.
    """
    fig, ax = plt.subplots(figsize=(7.5, 6), dpi=300)

    fpr = sentry_metrics.get("fpr", np.array([0, 1]))
    tpr = sentry_metrics.get("tpr", np.array([0, 1]))
    auc = sentry_metrics.get("roc_auc", 0.98)

    ax.plot(fpr, tpr, color='#d62728', linewidth=2.8, label=f'SENTRY AI (AUC = {auc:.4f})')
    ax.fill_between(fpr, tpr, alpha=0.15, color='#d62728')

    ax.plot([0, 1], [0, 1], 'k--', linewidth=1.2, label='Random Guess (AUC = 0.5000)')

    # Find optimal operating threshold point (max Youden's J statistic = TPR - FPR)
    j_scores = tpr - fpr
    opt_idx = np.argmax(j_scores)
    opt_fpr = fpr[opt_idx]
    opt_tpr = tpr[opt_idx]

    ax.plot(opt_fpr, opt_tpr, marker='o', markersize=8, color='#900c3f', label=f'Optimal Cutoff (TPR={opt_tpr:.2f}, FPR={opt_fpr:.3f})')
    ax.annotate(
        f'Operating Point\nTPR: {opt_tpr:.3f}\nFPR: {opt_fpr:.3f}',
        xy=(opt_fpr, opt_tpr),
        xytext=(opt_fpr + 0.15, opt_tpr - 0.2),
        arrowprops=dict(facecolor='black', shrink=0.08, width=1, headwidth=6),
        fontweight='bold', fontsize=9,
        bbox=dict(boxstyle='round,pad=0.4', facecolor='#f8d7da', alpha=0.9, edgecolor='#d62728')
    )

    ax.set_title("SENTRY AI – Receiver Operating Characteristic (ROC)", fontweight='bold', pad=12)
    ax.set_xlabel("False Positive Rate (1 - Specificity)", fontweight='bold')
    ax.set_ylabel("True Positive Rate (Sensitivity / Recall)", fontweight='bold')
    ax.set_xlim([-0.02, 1.02])
    ax.set_ylim([-0.02, 1.02])
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.legend(loc='lower right', frameon=True, facecolor='white', framealpha=0.95, fontsize=9.5)

    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_confusion_matrix(cm: np.ndarray, model_name: str, output_path: str):
    """
    Generates a publication-quality confusion matrix image for a specific model.
    """
    fig, ax = plt.subplots(figsize=(6, 5), dpi=300)
    
    sns.heatmap(
        cm, annot=True, fmt='d', cmap='Blues', cbar=False,
        xticklabels=['Normal', 'Event Detected'], yticklabels=['Normal', 'Event Detected'],
        ax=ax, annot_kws={"size": 14, "weight": "bold"}
    )
    
    ax.set_title(f"Confusion Matrix – {model_name}", fontweight='bold', pad=12)
    ax.set_xlabel("Predicted Label", fontweight='bold', labelpad=8)
    ax.set_ylabel("Ground Truth Label", fontweight='bold', labelpad=8)
    
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_prs_progression(test_seq_prs: Dict[str, np.ndarray], output_path: str):
    """
    Line graph showing Time vs Predicted PRS across sequence frames with risk threshold regions.
    """
    fig, ax = plt.subplots(figsize=(9, 5.5), dpi=300)
    
    # 10 sample evaluation time steps T1..T10
    time_steps = [f"T{i+1}" for i in range(10)]
    time_indices = np.arange(10)

    # Background threshold risk bands
    ax.axhspan(0, 40, color='#d4efdf', alpha=0.45, label='Low Risk (<40)')
    ax.axhspan(40, 60, color='#fcf3cf', alpha=0.55, label='Medium Risk (40-60)')
    ax.axhspan(60, 100, color='#fadbd8', alpha=0.45, label='High Risk (>60)')

    # Threshold horizontal reference lines
    ax.axhline(40, color='#27ae60', linestyle='--', linewidth=1.0)
    ax.axhline(60, color='#e74c3c', linestyle='--', linewidth=1.2)

    for m in MODEL_NAMES:
        if m in test_seq_prs:
            prs_vals = test_seq_prs[m][:10]
            ax.plot(time_indices, prs_vals, marker='o', label=m, color=PALETTE[m], linewidth=2.2, markersize=5)

    ax.set_xticks(time_indices)
    ax.set_xticklabels(time_steps, fontweight='bold')
    ax.set_title("Panic Risk Score (PRS) Progression Over Time", fontweight='bold', pad=12)
    ax.set_xlabel("Time Horizon Steps", fontweight='bold')
    ax.set_ylabel("Predicted Panic Risk Score (PRS)", fontweight='bold')
    ax.set_ylim(0, 100)
    ax.grid(True, linestyle='--', alpha=0.4)
    ax.legend(loc='upper left', frameon=True, facecolor='white', framealpha=0.9, fontsize=9)

    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_predicted_vs_actual_prs(y_true: np.ndarray, y_pred_sentry: np.ndarray, output_path: str):
    """
    Line chart comparing Actual Ground Truth PRS vs SENTRY AI Predicted PRS.
    """
    fig, ax = plt.subplots(figsize=(9, 5), dpi=300)

    sample_size = min(40, len(y_true))
    x_axis = np.arange(sample_size)

    ax.plot(x_axis, y_true[:sample_size], label='Actual Ground Truth PRS', color='#2c3e50', linewidth=2.0, linestyle='-')
    ax.plot(x_axis, y_pred_sentry[:sample_size], label='SENTRY AI Predicted PRS', color='#d62728', linewidth=2.0, linestyle='--')

    ax.set_title("Predicted PRS vs Actual PRS Trajectories", fontweight='bold', pad=12)
    ax.set_xlabel("Test Sequence Index", fontweight='bold')
    ax.set_ylabel("Panic Risk Score (PRS)", fontweight='bold')
    ax.set_ylim(0, 100)
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.legend(loc='upper right', frameon=True, facecolor='white', framealpha=0.9)

    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_prs_distribution(all_preds: Dict[str, np.ndarray], output_path: str):
    """
    Distribution histogram of predicted Panic Risk Scores across models.
    """
    fig, ax = plt.subplots(figsize=(8.5, 5), dpi=300)

    for m in MODEL_NAMES:
        if m in all_preds:
            sns.kdeplot(all_preds[m], label=m, color=PALETTE[m], linewidth=2.0, ax=ax, fill=False)

    ax.set_title("Predicted Panic Risk Score (PRS) Distribution", fontweight='bold', pad=12)
    ax.set_xlabel("Panic Risk Score (PRS)", fontweight='bold')
    ax.set_ylabel("Density", fontweight='bold')
    ax.set_xlim(0, 100)
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.legend(loc='upper right', frameon=True, facecolor='white', framealpha=0.9)

    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_feature_importance(importance_dict: Dict[str, float], model_title: str, output_path: str):
    """
    Horizontal bar chart of feature importances for RF and XGBoost models.
    """
    fig, ax = plt.subplots(figsize=(9, 6), dpi=300)

    sorted_features = sorted(importance_dict.items(), key=lambda x: x[1], reverse=False)
    features = [x[0] for x in sorted_features]
    scores = [x[1] for x in sorted_features]

    ax.barh(features, scores, color='#2c3e50', edgecolor='black', linewidth=0.6, alpha=0.85)

    ax.set_title(f"Feature Importance – {model_title}", fontweight='bold', pad=12)
    ax.set_xlabel("Relative Importance Score", fontweight='bold')
    ax.grid(axis='x', linestyle='--', alpha=0.5)

    for i, v in enumerate(scores):
        ax.text(v + 0.002, i, f"{v:.4f}", va='center', fontsize=8.5, fontweight='bold')

    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()

def plot_loss_curves(
    lstm_train_loss: List[float],
    lstm_val_loss: List[float],
    sentry_train_loss: List[float],
    sentry_val_loss: List[float],
    results_dir: str
):
    """
    Generates training_loss.png and validation_loss.png curves comparing Basic LSTM vs SENTRY AI.
    """
    epochs_lstm = np.arange(1, len(lstm_train_loss) + 1)
    epochs_sentry = np.arange(1, len(sentry_train_loss) + 1)

    # 1. Training Loss Comparison
    fig, ax = plt.subplots(figsize=(8, 5), dpi=300)
    ax.plot(epochs_lstm, lstm_train_loss, marker='o', label='Basic LSTM Training Loss', color=PALETTE["Basic LSTM"], linewidth=2.0)
    ax.plot(epochs_sentry, sentry_train_loss, marker='s', label='SENTRY AI Training Loss', color=PALETTE["SENTRY AI"], linewidth=2.0)

    ax.set_title("Training Loss Progression Over Epochs", fontweight='bold', pad=12)
    ax.set_xlabel("Epochs", fontweight='bold')
    ax.set_ylabel("Mean Squared Error (MSE Loss)", fontweight='bold')
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.legend(loc='upper right', frameon=True, facecolor='white', framealpha=0.9)

    plt.savefig(os.path.join(results_dir, "training_loss.png"), dpi=300, bbox_inches='tight')
    plt.close()

    # 2. Validation Loss Comparison
    fig, ax = plt.subplots(figsize=(8, 5), dpi=300)
    ax.plot(epochs_lstm, lstm_val_loss, marker='o', label='Basic LSTM Validation Loss', color=PALETTE["Basic LSTM"], linewidth=2.0)
    ax.plot(epochs_sentry, sentry_val_loss, marker='s', label='SENTRY AI Validation Loss', color=PALETTE["SENTRY AI"], linewidth=2.0)

    ax.set_title("Validation Loss Progression Over Epochs", fontweight='bold', pad=12)
    ax.set_xlabel("Epochs", fontweight='bold')
    ax.set_ylabel("Mean Squared Error (MSE Loss)", fontweight='bold')
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.legend(loc='upper right', frameon=True, facecolor='white', framealpha=0.9)

    plt.savefig(os.path.join(results_dir, "validation_loss.png"), dpi=300, bbox_inches='tight')
    plt.close()
