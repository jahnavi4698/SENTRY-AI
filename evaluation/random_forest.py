"""
Random Forest Baseline Model
SENTRY AI IEEE Research Evaluation Framework

Converts temporal sequence tensors (30 frames x 20 features) into fixed-length
aggregated statistical feature vectors (7 stats x 20 features = 140 features) before training.
"""

import time
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from typing import Tuple, List, Dict

FEATURE_NAMES = [
    "Crowd Density", "Average Speed", "Velocity Variance", "Acceleration", "Direction Entropy",
    "Optical Flow Magnitude", "Optical Flow Direction", "Congestion Ratio", "Zone Occupancy", "Average Inter-Person Distance",
    "Running Ratio", "Stop Ratio", "Local Density Variance", "Motion Variance", "Trajectory Divergence",
    "Flow Consistency", "Crowd Dispersion Index", "Crowd Compactness", "Enhanced Velocity Variance", "Group Cohesion Score"
]

def extract_statistical_features(X: np.ndarray) -> np.ndarray:
    """
    Converts temporal sequences of shape (N, 30, 20) into (N, 140) aggregated feature vectors.
    Computes 7 statistical metrics per feature: Mean, Max, Min, Std, Var, Median, Trend/Slope.
    """
    N, T, F = X.shape
    stats_list = []
    
    time_indices = np.arange(T, dtype=np.float32)
    time_mean = time_indices.mean()
    time_var = np.var(time_indices) + 1e-8

    # Mean: (N, F)
    f_mean = np.mean(X, axis=1)
    # Max: (N, F)
    f_max = np.max(X, axis=1)
    # Min: (N, F)
    f_min = np.min(X, axis=1)
    # Std: (N, F)
    f_std = np.std(X, axis=1)
    # Var: (N, F)
    f_var = np.var(X, axis=1)
    # Median: (N, F)
    f_median = np.median(X, axis=1)

    # Trend / Slope across 30 time steps: (N, F)
    # slope = sum((t - mean_t) * (x_t - mean_x)) / sum((t - mean_t)^2)
    x_centered = X - f_mean[:, np.newaxis, :]  # (N, T, F)
    t_centered = (time_indices - time_mean)[np.newaxis, :, np.newaxis]  # (1, T, 1)
    f_slope = (x_centered * t_centered).sum(axis=1) / (T * time_var)

    # Concatenate all 7 statistics for each feature: (N, 140)
    features = np.hstack([f_mean, f_max, f_min, f_std, f_var, f_median, f_slope])
    return features

class RandomForestBaseline:
    def __init__(self, n_estimators: int = 25, random_state: int = 42):
        self.model = RandomForestRegressor(
            n_estimators=n_estimators,
            max_depth=8,
            max_samples=4000,
            random_state=random_state,
            n_jobs=1
        )
        self.fitted = False
        self.feature_names = FEATURE_NAMES

    def fit(self, train_X: np.ndarray, train_Y: np.ndarray):
        """
        Fits Random Forest Regressor on aggregated statistical features.
        """
        features = extract_statistical_features(train_X)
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
            raise RuntimeError("RandomForestBaseline must be fitted before calling predict.")

        features = extract_statistical_features(test_X)

        start_time = time.time()
        preds = self.model.predict(features)
        total_time_sec = time.time() - start_time

        avg_latency_ms = (total_time_sec / len(test_X)) * 1000.0
        preds = np.clip(preds, 0.0, 100.0)
        return preds, avg_latency_ms

    def get_feature_importances(self) -> Dict[str, float]:
        """
        Aggregates feature importances of 140 statistical features back to the 20 physical features.
        """
        if not self.fitted:
            raise RuntimeError("Model must be fitted before retrieving feature importances.")

        raw_importances = self.model.feature_importances_  # Shape: (140,)
        num_features = len(self.feature_names)
        
        # 140 features = 7 stats x 20 features
        aggregated_imp = np.zeros(num_features, dtype=np.float32)
        for stat_idx in range(7):
            stat_block = raw_importances[stat_idx * num_features : (stat_idx + 1) * num_features]
            aggregated_imp += stat_block

        total_imp = aggregated_imp.sum() + 1e-8
        norm_imp = aggregated_imp / total_imp

        importance_dict = {
            self.feature_names[i]: round(float(norm_imp[i]), 4)
            for i in range(num_features)
        }
        return importance_dict
