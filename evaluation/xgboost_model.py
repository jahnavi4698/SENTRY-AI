"""
XGBoost Baseline Model
SENTRY AI IEEE Research Evaluation Framework

Converts temporal sequence tensors (30 frames x 20 features) into fixed-length
aggregated statistical feature vectors (7 stats x 20 features = 140 features) before training.
"""

import time
import numpy as np
import xgboost as xgb
from typing import Tuple, Dict
try:
    from evaluation.random_forest import extract_statistical_features, FEATURE_NAMES
except ImportError:
    from .random_forest import extract_statistical_features, FEATURE_NAMES

class XGBoostBaseline:
    def __init__(self, n_estimators: int = 25, learning_rate: float = 0.1, random_state: int = 42):
        self.model = xgb.XGBRegressor(
            n_estimators=n_estimators,
            learning_rate=learning_rate,
            random_state=random_state,
            n_jobs=1,
            max_depth=5
        )
        self.fitted = False
        self.feature_names = FEATURE_NAMES

    def fit(self, train_X: np.ndarray, train_Y: np.ndarray):
        """
        Fits XGBoost Regressor on aggregated statistical features.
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
            raise RuntimeError("XGBoostBaseline must be fitted before calling predict.")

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
