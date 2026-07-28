"""
Computer Vision Processing Pipeline & Multi-Zone Grid Divider
Computes Optical Flow, Direction Entropy, Bounding Boxes & Zone Analytics
SENTRY AI Surveillance Platform
"""

import cv2
import numpy as np
import math
from typing import Dict, List, Tuple, Any

class VisionPipelineProcessor:
    def __init__(self, grid_rows: int = 3, grid_cols: int = 3):
        self.grid_rows = grid_rows
        self.grid_cols = grid_cols
        self.prev_gray = None

    def calculate_farneback_optical_flow(self, current_frame_gray: np.ndarray) -> Tuple[float, np.ndarray]:
        """
        Computes dense Optical Flow using Gunnar Farneback method.
        Returns average flow magnitude and flow magnitude map.
        """
        if self.prev_gray is None or self.prev_gray.shape != current_frame_gray.shape:
            self.prev_gray = current_frame_gray.copy()
            return 0.0, np.zeros_like(current_frame_gray, dtype=np.float32)

        flow = cv2.calcOpticalFlowFarneback(
            self.prev_gray,
            current_frame_gray,
            None,
            pyr_scale=0.5,
            levels=3,
            winsize=15,
            iterations=3,
            poly_n=5,
            poly_sigma=1.2,
            flags=0
        )

        magnitude, angle = cv2.cartToPolar(flow[..., 0], flow[..., 1])
        avg_magnitude = float(np.mean(magnitude))
        self.prev_gray = current_frame_gray.copy()

        return avg_magnitude, magnitude

    def process_grid_zones(
        self,
        frame_width: int,
        frame_height: int,
        persons: List[Dict[str, Any]],
        prs_engine
    ) -> List[Dict[str, Any]]:
        """
        Divides frame into grid_rows x grid_cols intelligent zones.
        Calculates localized density, avg speed, direction, and zone PRS.
        """
        zone_width = frame_width / self.grid_cols
        zone_height = frame_height / self.grid_rows

        zones = []
        max_zone_capacity = max(5, int((frame_width * frame_height * 0.05) / 1000))

        for r in range(self.grid_rows):
            for c in range(self.grid_cols):
                zone_id = f"Z-{r+1}{chr(65+c)}"  # e.g., Z-1A, Z-1B
                x_min = c * zone_width
                x_max = (c + 1) * zone_width
                y_min = r * zone_height
                y_max = (r + 1) * zone_height

                # Filter persons inside this zone
                zone_persons = []
                zone_speeds = []
                zone_accels = []
                zone_angles = []

                for p in persons:
                    cx = p["x"] + p["w"] / 2.0
                    cy = p["y"] + p["h"] / 2.0
                    if x_min <= cx <= x_max and y_min <= cy <= y_max:
                        zone_persons.append(p)
                        zone_speeds.append(p.get("speed", 0.0))
                        zone_accels.append(p.get("accel", 0.0))
                        zone_angles.append(p.get("angle", 0.0))

                zone_prs_data = prs_engine.calculate_prs(
                    person_count=len(zone_persons),
                    max_capacity=max_zone_capacity,
                    speeds=zone_speeds,
                    accelerations=zone_accels,
                    angles=zone_angles,
                    optical_flow_mag=np.mean(zone_speeds) * 0.8 if zone_speeds else 0.0,
                    zone_criticality=1.2 if (r == 1 and c == 1) else 1.0  # Center bottleneck zone boost
                )

                zones.append({
                    "zone_id": zone_id,
                    "row": r,
                    "col": c,
                    "bounds": {
                        "x": int(x_min),
                        "y": int(y_min),
                        "w": int(zone_width),
                        "h": int(zone_height)
                    },
                    "person_count": len(zone_persons),
                    "density_ratio": round(len(zone_persons) / max_zone_capacity, 2),
                    "avg_speed": round(float(np.mean(zone_speeds)), 2) if zone_speeds else 0.0,
                    "prs": zone_prs_data["prs"],
                    "risk_level": zone_prs_data["risk_level"],
                    "level_color": zone_prs_data["level_color"],
                    "dominant_factor": zone_prs_data["dominant_factor"]
                })

        return zones
