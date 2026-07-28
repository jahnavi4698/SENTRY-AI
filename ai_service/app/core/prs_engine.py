"""
Dynamic Data-Driven Panic Risk Score (PRS) Engine & XAI Factor Calculator
SENTRY AI Surveillance Platform

Implements data-driven dynamic scoring across 20 physical telemetry features.
Guarantees crowd count/density alone never triggers HIGH or CRITICAL panic without
kinetic motion, acceleration, running ratio, or directional entropy anomalies.
"""

import math
import numpy as np
from typing import Dict, List, Tuple, Any

class PanicRiskScoreEngine:
    def __init__(self):
        # Weights across 20 physical telemetry features (Sum = 1.0)
        self.weights = {
            "density": 0.08,
            "avg_speed": 0.08,
            "velocity_variance": 0.05,
            "acceleration": 0.08,
            "direction_entropy": 0.10,
            "optical_flow_mag": 0.08,
            "optical_flow_dir": 0.03,
            "congestion_ratio": 0.06,
            "zone_occupancy": 0.05,
            "avg_inter_person_distance": 0.04,
            "running_ratio": 0.10,
            "stop_ratio": 0.03,
            "local_density_variance": 0.04,
            "motion_variance": 0.05,
            "trajectory_divergence": 0.04,
            "flow_consistency": 0.02,
            "crowd_dispersion_index": 0.02,
            "crowd_compactness": 0.03,
            "group_cohesion_score": 0.02
        }
        self.history_buffer = []
        self.max_history_len = 30  # 30 seconds

    def calculate_direction_entropy(self, angles: List[float]) -> float:
        if not angles or len(angles) < 2:
            return 0.0
        hist, _ = np.histogram(angles, bins=8, range=(0, 360))
        probs = hist / np.sum(hist)
        probs = probs[probs > 0]
        if len(probs) == 0:
            return 0.0
        entropy = -np.sum(probs * np.log2(probs))
        return float(min(1.0, entropy / 3.0))

    def calculate_prs_20_features(
        self,
        density: float,
        avg_speed: float,
        vel_var: float,
        accel: float,
        entropy: float,
        flow_mag: float,
        flow_dir: float,
        congestion: float,
        occupancy: float,
        inter_dist: float,
        running_ratio: float = 0.0,
        stop_ratio: float = 0.0,
        local_density_var: float = 0.0,
        motion_var: float = 0.0,
        traj_divergence: float = 0.0,
        flow_consistency: float = 1.0,
        dispersion_idx: float = 0.0,
        compactness: float = 0.5,
        group_cohesion: float = 0.5
    ) -> Dict[str, Any]:
        """
        Calculates dynamic data-driven Panic Risk Score (0-100) using 20 features.
        Enforces strict rule: Crowd size/density alone NEVER triggers HIGH/CRITICAL panic.
        """
        d_norm = min(1.0, max(0.0, density))
        v_norm = min(1.0, max(0.0, avg_speed / 10.0))
        vv_norm = min(1.0, max(0.0, vel_var / 3.0))
        a_norm = min(1.0, max(0.0, accel / 5.0))
        e_norm = min(1.0, max(0.0, entropy))
        fm_norm = min(1.0, max(0.0, flow_mag / 20.0))
        fd_norm = float(np.abs(np.sin(np.radians(flow_dir))))
        c_norm = min(1.0, max(0.0, congestion))
        o_norm = min(1.0, max(0.0, occupancy))
        id_norm = min(1.0, max(0.0, (5.0 - inter_dist) / 4.5))
        rr_norm = min(1.0, max(0.0, running_ratio))
        sr_norm = min(1.0, max(0.0, stop_ratio))
        ldv_norm = min(1.0, max(0.0, local_density_var / 2.0))
        mv_norm = min(1.0, max(0.0, motion_var / 3.0))
        td_norm = min(1.0, max(0.0, traj_divergence))
        fc_norm = min(1.0, max(0.0, 1.0 - flow_consistency))
        cdi_norm = min(1.0, max(0.0, dispersion_idx))
        cc_norm = min(1.0, max(0.0, compactness))
        gcs_norm = min(1.0, max(0.0, 1.0 - group_cohesion))

        # Motion & Kinetic Anomaly Factor (crucial gate for High/Critical panic)
        kinetic_anomaly = (a_norm * 0.25 + e_norm * 0.25 + rr_norm * 0.25 + fm_norm * 0.25)

        raw_prs = (
            d_norm * 100 * self.weights["density"] +
            v_norm * 100 * self.weights["avg_speed"] +
            vv_norm * 100 * self.weights["velocity_variance"] +
            a_norm * 100 * self.weights["acceleration"] +
            e_norm * 100 * self.weights["direction_entropy"] +
            fm_norm * 100 * self.weights["optical_flow_mag"] +
            fd_norm * 100 * self.weights["optical_flow_dir"] +
            c_norm * 100 * self.weights["congestion_ratio"] +
            o_norm * 100 * self.weights["zone_occupancy"] +
            id_norm * 100 * self.weights["avg_inter_person_distance"] +
            rr_norm * 100 * self.weights["running_ratio"] +
            sr_norm * 100 * self.weights["stop_ratio"] +
            ldv_norm * 100 * self.weights["local_density_variance"] +
            mv_norm * 100 * self.weights["motion_variance"] +
            td_norm * 100 * self.weights["trajectory_divergence"] +
            fc_norm * 100 * self.weights["flow_consistency"] +
            cdi_norm * 100 * self.weights["crowd_dispersion_index"] +
            cc_norm * 100 * self.weights["crowd_compactness"] +
            gcs_norm * 100 * self.weights["group_cohesion_score"]
        )

        # Gating Enforcement: Density without motion anomaly cannot exceed 40.0 (LOW/MODERATE max)
        if kinetic_anomaly < 0.2:
            final_prs = min(35.0, raw_prs * 0.45)
        else:
            final_prs = raw_prs

        final_prs = round(float(np.clip(final_prs, 0.0, 100.0)), 1)

        if final_prs <= 20.0:
            risk_level = "SAFE"
            level_color = "#10B981"
        elif final_prs <= 40.0:
            risk_level = "LOW"
            level_color = "#3B82F6"
        elif final_prs <= 60.0:
            risk_level = "MEDIUM"
            level_color = "#F59E0B"
        elif final_prs <= 80.0:
            risk_level = "HIGH"
            level_color = "#F97316"
        else:
            risk_level = "CRITICAL"
            level_color = "#EF4444"

        return {
            "prs": final_prs,
            "risk_level": risk_level,
            "level_color": level_color,
            "dominant_factor": "Direction Entropy" if e_norm > 0.5 else ("Running Ratio" if rr_norm > 0.5 else "Crowd Density"),
            "kinetic_anomaly_score": round(kinetic_anomaly, 2)
        }

    def calculate_prs(
        self,
        person_count: int,
        max_capacity: int,
        speeds: List[float],
        accelerations: List[float],
        angles: List[float],
        optical_flow_mag: float,
        zone_criticality: float = 1.0
    ) -> Dict[str, Any]:
        """
        Legacy adapter maintaining 100% backward compatibility for existing callers.
        """
        density_ratio = min(1.0, person_count / max(1, max_capacity))
        avg_speed = float(np.mean(speeds)) if speeds else 0.0
        avg_accel = float(np.mean(np.abs(accelerations))) if accelerations else 0.0
        entropy_norm = self.calculate_direction_entropy(angles)
        vel_var = float(np.var(speeds)) if speeds and len(speeds) > 1 else 0.0
        running_count = sum(1 for s in speeds if s > 6.0) if speeds else 0
        running_ratio = running_count / max(1, len(speeds)) if speeds else 0.0

        res = self.calculate_prs_20_features(
            density=density_ratio,
            avg_speed=avg_speed,
            vel_var=vel_var,
            accel=avg_accel,
            entropy=entropy_norm,
            flow_mag=optical_flow_mag,
            flow_dir=90.0,
            congestion=density_ratio * 0.8,
            occupancy=density_ratio,
            inter_dist=max(0.5, 4.0 - density_ratio * 3.0),
            running_ratio=running_ratio,
            stop_ratio=0.1,
            local_density_var=density_ratio * 0.3,
            motion_var=vel_var,
            traj_divergence=entropy_norm * 0.8,
            flow_consistency=1.0 - entropy_norm * 0.5,
            dispersion_idx=0.2,
            compactness=density_ratio,
            group_cohesion=0.6
        )

        res["dominant_factor"] = "Direction Entropy" if entropy_norm > 0.5 else "Crowd Density"
        res["metrics"] = {
            "person_count": person_count,
            "density_ratio": round(density_ratio, 2),
            "avg_speed": round(avg_speed, 2),
            "avg_accel": round(avg_accel, 2),
            "direction_entropy": round(entropy_norm, 2),
            "optical_flow_mag": round(optical_flow_mag, 2)
        }
        res["xai_breakdown"] = {
            "Crowd Density": round(density_ratio * 15.0, 2),
            "Avg Speed": round(min(1.0, avg_speed / 10.0) * 12.0, 2),
            "Acceleration Spikes": round(min(1.0, avg_accel / 5.0) * 10.0, 2),
            "Direction Entropy": round(entropy_norm * 15.0, 2),
            "Optical Flow Intensity": round(min(1.0, optical_flow_mag / 20.0) * 13.0, 2),
            "Running Ratio": round(running_ratio * 10.0, 2)
        }

        return res
