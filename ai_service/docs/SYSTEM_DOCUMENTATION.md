# SENTRY AI — Machine Learning System & Research Documentation

## Executive Overview

**SENTRY AI** is an enterprise-grade AI-powered surveillance and early panic warning system designed to predict crowd stampedes and panic escalation **10 to 30 seconds before physical injury occurs**.

This document details the production-ready research machine learning workflow, data processing pipeline, feature engineering, Leave-One-Scene-Out (LOSO) cross-validation protocol, Explainable AI (XAI) feature attribution methodology, and viva defense guidance.

---

## 1. Dataset Strategy & Assumptions

- **Primary Benchmark**: **UMN Crowd Dataset** (University of Minnesota Benchmark for Normal-to-Panic Crowd Transitions).
- **Scope & Scale**: Documented as a targeted benchmark containing 11 video sequences across 3 scenes (Scene 1: Outdoor Lawn, Scene 2: Indoor Plaza, Scene 3: Outdoor Concourse).
- **Synthetic Augmentation**: Synthetic feature sequences are generated **strictly for data augmentation and regularization**, never as the primary training dataset.
- **Extensibility**: The data loading and feature extraction abstractions are designed so additional public datasets (*UCSD Pedestrian, Avenue, ShanghaiTech*) can be integrated into `datasets/processed/` without altering the core training pipeline.

---

## 2. Project Directory Structure

```
ai_service/
├── datasets/
│   ├── UMN/                  # Raw UMN video benchmark sequences
│   ├── synthetic/            # Synthetic data augmentation samples (augmented_sequences.pt)
│   └── processed/            # Clean 10-feature sliding window tensors (umn_features.pt)
├── models/
│   └── weights/              # Saved model weights (best_model.pth, lstm_panic_weights.pth, scaler_params.json, model_torchscript.pt)
├── training/
│   ├── logs/                 # Training run execution logs
│   └── metrics/              # Evaluation metrics, history, config (metrics.json, config.json, best_epoch.json)
├── scripts/
│   ├── extract_umn_features.py            # 10-feature extraction & quality cleaning script
│   ├── generate_synthetic_augmentation.py # Synthetic data augmentation generator
│   └── train_pipeline.py                  # PyTorch LOSO cross-validation & artifact saver
├── configs/
│   └── model_config.json     # Hyperparameters, feature schema & model configuration
├── docs/
│   └── SYSTEM_DOCUMENTATION.md # Comprehensive research documentation
└── app/
    ├── core/
    │   └── prs_engine.py      # Dynamic Panic Risk Score (PRS) Engine
    └── models/
        └── lstm_predictor.py # Real-time PyTorch LSTM Predictor & XAI Engine
```

---

## 3. Preprocessing & 10 Physical Feature Extraction

Every frame is processed through YOLOv11 person detection, DeepSORT tracking, and Gunnar Farneback Dense Optical Flow to extract **10 real physical metrics**:

1. **Crowd Density ($D$)**: Ratio of detected persons to physical zone capacity ($N / N_{max}$).
2. **Average Speed ($V_{avg}$)**: Mean velocity magnitude across detected individuals ($\text{px/frame}$ or $\text{m/s}$).
3. **Velocity Variance ($\sigma^2_v$)**: Kinetic velocity turbulence representing movement instability.
4. **Acceleration ($A_{avg}$)**: Sudden velocity rate of change ($\Delta V / \Delta t$) denoting sudden burst running.
5. **Direction Entropy ($H_{dir}$)**: Shannon entropy computed across 8 directional angle quantization bins ($H = -\sum P(x) \log_2 P(x)$). High entropy ($H \to 1.0$) indicates multi-directional chaotic escape motion.
6. **Optical Flow Magnitude ($M_{of}$)**: Dense pixel displacement vector intensity calculated via Farneback algorithm.
7. **Optical Flow Direction ($\theta_{of}$)**: Mean dominant angle of dense optical flow vectors.
8. **Congestion Ratio ($C_{lvl}$)**: Localized spatial clustering density near exit choke points.
9. **Zone Occupancy ($O_{zone}$)**: Fraction of active spatial grid cells occupied by people.
10. **Average Inter-Person Distance ($d_{avg}$)**: Mean pairwise distance between detected centroids.

> [!NOTE]
> **Panic Risk Score (PRS)** is NOT treated as a dataset input feature. It is computed separately during preprocessing by the validated `PRSEngine` as project-generated supervision labels.

---

## 4. Data Quality & Hygiene Safeguards

Before sequence generation, the pipeline automatically:
- Filters out corrupted frames and invalid sequence windows.
- Detects and removes `NaN` or `Inf` floating-point values.
- Validates physical feature value ranges ($D \in [0, 1]$, $H_{dir} \in [0, 1]$, $V \ge 0$).
- Drops incomplete sliding windows or frames with missing detection breaks.

---

## 5. Sequence Generation & FPS-Derived Horizons

- **Sliding Window**: 30-frame sequence ($X \in \mathbb{R}^{30 \times 10}$).
- **FPS-Derived Prediction Horizons**: Automatically scales target prediction steps based on video frame rate ($FPS=30$ yields $+30, +60, +90$ frame steps, corresponding to $+1.0s, +2.0s, +3.0s$ or $+10s, +20s, +30s$ forecast horizons).

---

## 6. Training-Set-Only Feature Normalization

- Computes Z-score standardization parameters ($\mu_j, \sigma_j$) **strictly on the training split** of each fold to prevent validation/test data leakage.
- Exports normalization parameters to `scaler_params.json` for live runtime inference.

---

## 7. Training & Leave-One-Scene-Out (LOSO) Validation

- **Optimization**: `AdamW(lr=1e-3, weight_decay=1e-4)`.
- **Scheduler**: `ReduceLROnPlateau(mode='min', factor=0.5, patience=3)`.
- **Regularization**: Gradient Clipping (`max_norm=1.0`), Early Stopping (`patience=6`), Fixed Random Seed (`seed=42`).
- **Validation Protocol**: **Leave-One-Scene-Out (LOSO)** Cross-Validation across UMN Scene 1 (Lawn), Scene 2 (Plaza), and Scene 3 (Concourse) to test spatial generalization to unseen camera views.

### Evaluation Metrics Summary:
- **Regression**: MAE, RMSE, $R^2$ Score.
- **Classification / Alarm ($PRS \ge 60$)**: Precision, Recall, F1 Score, False Alarm Rate (FAR), Early Panic Detection Accuracy.

---

## 8. Explainable AI (XAI) Feature Attribution

The system uses **Gradient Sensitivity Feature Attribution** ($\nabla_X \hat{Y} = \left| \frac{\partial \hat{Y}}{\partial X} \right|$):
- Computes partial derivatives of the predicted future risk output with respect to input features across the 30-frame sequence.
- Ranks top 5 contributing physical features with normalized percentage contributions.
- Generates natural language human-readable explanations for security operators.

---

## 9. Viva Defense & Engineering Q&A

**Q1: Why use an LSTM for panic prediction instead of a standard CNN or 2D Object Detector?**
*Answer*: Standard 2D object detectors (YOLO, Faster R-CNN) only inspect spatial layout at a single instant in time. Panic escalation is inherently a dynamic temporal process—acceleration spikes, velocity turbulence, and direction entropy evolve over time. The PyTorch LSTM processes a 30-frame sliding window tensor to model sequential temporal dynamics and forecast risk $10s-30s$ into the future.

**Q2: Why perform Leave-One-Scene-Out (LOSO) Cross-Validation instead of a random train/test split?**
*Answer*: Random train/test splits on video frames suffer from extreme temporal correlation data leakage (adjacent frames look nearly identical). LOSO cross-validation trains the model on 2 complete UMN camera scenes and validates on the 3rd unseen scene, proving true spatial generalization across different camera angles and lighting environments.

**Q3: How is data leakage prevented during feature scaling?**
*Answer*: Mean ($\mu$) and standard deviation ($\sigma$) statistics are calculated strictly from the training fold in each cross-validation step. The validation set is normalized using the training parameters, and the final training set parameters are exported to `scaler_params.json` for production inference.
