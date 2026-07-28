"""
Optical Flow Threshold Baseline Model
SENTRY AI IEEE Research Evaluation Framework

Note on Data Processing:
The raw videos were preprocessed into 20-feature sequence tensors. This module operates on
the precomputed 'Optical Flow Magnitude' feature (Feature Index 5) extracted during preprocessing.
"""

import time
import numpy as np
import torch
from sklearn.linear_model import LinearRegression
from typing import Tuple

class OpticalFlowBaseline:
    def __init__(self, flow_feature_idx: int = 5):
        self.flow_feature_idx = flow_feature_idx
        self.model = LinearRegression()
        self.fitted = False
        self.description = (
            "Optical Flow Threshold Baseline: Uses precomputed Optical Flow Magnitude "
            "(Feature Index 5) aggregated across temporal frames to predict Panic Risk Score (PRS)."
        )

    def extract_flow_features(self, X: np.ndarray) -> np.ndarray:
        """
        X shape: (N, 30, 20) -> returns aggregated optical flow features (N, 2)
        using mean and max optical flow magnitude across 30 time steps.
        """
        flow_mag = X[:, :, self.flow_feature_idx]  # (N, 30)
        mean_flow = np.mean(flow_mag, axis=1, keepdims=True)
        max_flow = np.max(flow_mag, axis=1, keepdims=True)
        return np.hstack([mean_flow, max_flow])

    def fit(self, train_X: np.ndarray, train_Y: np.ndarray):
        """
        Fits linear mapping from optical flow statistics to ground truth PRS on train split.
        """
        features = self.extract_flow_features(train_X)
        # Target is continuous PRS (+30s horizon target)
        if train_Y.ndim == 2:
            target = train_Y[:, 2]
        else:
            target = train_Y
        
        self.model.fit(features, target)
        self.fitted = True

    def predict(self, test_X: np.ndarray) -> Tuple[np.ndarray, float]:
        """
        Predicts continuous PRS and measures average inference latency per sequence in milliseconds.
        """
        if not self.fitted:
            raise RuntimeError("OpticalFlowBaseline must be fitted before calling predict.")

        features = self.extract_flow_features(test_X)
        
        start_time = time.time()
        preds = self.model.predict(features)
        total_time_sec = time.time() - start_time
        
        avg_latency_ms = (total_time_sec / len(test_X)) * 1000.0
        # Clip predictions to valid PRS range [0.0, 100.0]
        preds = np.clip(preds, 0.0, 100.0)
        return preds, avg_latency_ms
