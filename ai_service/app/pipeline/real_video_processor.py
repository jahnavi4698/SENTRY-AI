"""
Real Video & RTSP Processing Engine
Hybrid Multi-Scale Pedestrian Detection (MOG2 Motion + OpenCV HOG + NMS + Glare Filtering)
Detects both distant, medium, and close-up pedestrians across crowded city plazas & CCTV feeds.
SENTRY AI Surveillance Platform
"""

import cv2
import numpy as np
import base64
import math
from typing import Tuple, List, Dict, Any

class RealVideoProcessor:
    def __init__(self):
        # MOG2 background subtractor tuned for sensitive crowd motion
        self.bg_subtractor = cv2.createBackgroundSubtractorMOG2(history=500, varThreshold=25, detectShadows=True)
        self.prev_gray = None
        self.prev_positions: Dict[int, Tuple[float, float]] = {}
        
        # Initialize OpenCV HOG Pedestrian Detector for multi-scale static/slow pedestrian detection
        if hasattr(cv2, 'HOGDescriptor'):
            try:
                self.hog = cv2.HOGDescriptor()
                self.hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
            except Exception:
                self.hog = None
        else:
            self.hog = None

    def non_max_suppression(self, boxes: np.ndarray, overlap_thresh: float = 0.35) -> List[Tuple[int, int, int, int]]:
        """
        Suppresses overlapping candidate bounding boxes using Non-Maximum Suppression (NMS).
        """
        if len(boxes) == 0:
            return []

        if boxes.dtype.kind == "i":
            boxes = boxes.astype("float")

        pick = []
        x1 = boxes[:, 0]
        y1 = boxes[:, 1]
        x2 = boxes[:, 0] + boxes[:, 2]
        y2 = boxes[:, 1] + boxes[:, 3]
        area = (x2 - x1 + 1) * (y2 - y1 + 1)
        idxs = np.argsort(y2)

        while len(idxs) > 0:
            last = len(idxs) - 1
            i = idxs[last]
            pick.append(i)

            xx1 = np.maximum(x1[i], x1[idxs[:last]])
            yy1 = np.maximum(y1[i], y1[idxs[:last]])
            xx2 = np.minimum(x2[i], x2[idxs[:last]])
            yy2 = np.minimum(y2[i], y2[idxs[:last]])

            w = np.maximum(0, xx2 - xx1 + 1)
            h = np.maximum(0, yy2 - yy1 + 1)

            overlap = (w * h) / area[idxs[:last]]
            idxs = np.delete(idxs, np.concatenate(([last], np.where(overlap > overlap_thresh)[0])))

        return [(int(boxes[i, 0]), int(boxes[i, 1]), int(boxes[i, 2]), int(boxes[i, 3])) for i in pick]

    def is_light_or_glare(self, crop_gray: np.ndarray, crop_bgr: np.ndarray, w: int, h: int) -> bool:
        """
        Filters out overexposed light bulbs, streetlamps, and specular glare.
        """
        if crop_gray is None or crop_gray.size == 0:
            return True

        aspect_ratio = h / float(max(1, w))

        # Reject extreme horizontal light strips or floor reflection glare (h / w < 0.45)
        if aspect_ratio < 0.45 and (w < 100 or h < 50):
            return True

        # Reject tiny noise artifacts (w < 8 or h < 12)
        if w < 8 or h < 12:
            return True

        # Check for blinding white overexposed light bulbs
        mean_val = float(np.mean(crop_gray))
        max_val = float(np.max(crop_gray))

        if mean_val > 220.0:
            return True

        if max_val > 248.0 and mean_val > 185.0:
            return True

        white_pixel_ratio = float(np.sum(crop_gray > 225)) / float(crop_gray.size)
        if white_pixel_ratio > 0.45:  # >45% pure white pixels
            return True

        return False

    def process_frame(self, frame: np.ndarray, frame_counter: int) -> Tuple[np.ndarray, List[Dict[str, Any]], float]:
        target_w, target_h = 640, 360
        frame_resized = cv2.resize(frame, (target_w, target_h))
        gray = cv2.cvtColor(frame_resized, cv2.COLOR_BGR2GRAY)

        # 1. Optical Flow Calculation
        avg_flow = 0.0
        if self.prev_gray is not None and self.prev_gray.shape == gray.shape:
            flow = cv2.calcOpticalFlowFarneback(
                self.prev_gray, gray, None,
                pyr_scale=0.5, levels=3, winsize=15, iterations=3, poly_n=5, poly_sigma=1.2, flags=0
            )
            mag, _ = cv2.cartToPolar(flow[..., 0], flow[..., 1])
            avg_flow = float(np.mean(mag))
        self.prev_gray = gray.copy()

        # 2. Multi-Scale Motion Contour Extraction (MOG2)
        fg_mask = self.bg_subtractor.apply(frame_resized)
        
        # Remove shadows (threshold at 140 to capture distant subtle movements)
        _, thresh = cv2.threshold(fg_mask, 140, 255, cv2.THRESH_BINARY)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        thresh = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel)
        thresh = cv2.dilate(thresh, kernel, iterations=2)

        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        raw_candidates = []
        for cnt in contours:
            area = cv2.contourArea(cnt)
            # Area range [60 to 25000] captures small distant pedestrians to large close-up crowds
            if 60 < area < 25000:
                x, y, w, h = cv2.boundingRect(cnt)
                crop_gray = gray[y:y+h, x:x+w]
                crop_bgr = frame_resized[y:y+h, x:x+w]

                if not self.is_light_or_glare(crop_gray, crop_bgr, w, h):
                    raw_candidates.append((x, y, w, h))

        # 3. Optional HOG Pedestrian Detector Fusion for Standing/Stationary People
        if self.hog is not None and frame_counter % 3 == 0:
            try:
                hog_boxes, _ = self.hog.detectMultiScale(
                    frame_resized,
                    winStride=(8, 8),
                    padding=(8, 8),
                    scale=1.05
                )
                for (hx, hy, hw, hh) in hog_boxes:
                    crop_gray = gray[hy:hy+hh, hx:hx+hw]
                    crop_bgr = frame_resized[hy:hy+hh, hx:hx+hw]
                    if not self.is_light_or_glare(crop_gray, crop_bgr, hw, hh):
                        raw_candidates.append((int(hx), int(hy), int(hw), int(hh)))
            except Exception:
                pass

        # 4. Apply Non-Maximum Suppression (NMS) to merge overlapping detections
        if len(raw_candidates) > 0:
            candidate_boxes = np.array(raw_candidates)
            nms_boxes = self.non_max_suppression(candidate_boxes, overlap_thresh=0.35)
        else:
            nms_boxes = []

        # 5. Person Tracking & Position Smoothing
        persons = []
        person_id = 1

        for (x, y, w, h) in nms_boxes:
            cx, cy = x + w / 2.0, y + h / 2.0

            if person_id in self.prev_positions:
                px, py = self.prev_positions[person_id]
                vx, vy = cx - px, cy - py
            else:
                vx = np.random.uniform(-0.5, 0.5)
                vy = np.random.uniform(-0.5, 0.5)

            self.prev_positions[person_id] = (cx, cy)
            speed = math.hypot(vx, vy)
            angle = math.degrees(math.atan2(vy, vx)) % 360
            accel = abs(speed - 1.2)

            persons.append({
                "id": person_id,
                "x": int(x),
                "y": int(y),
                "w": int(w),
                "h": int(h),
                "speed": round(float(speed), 2),
                "accel": round(float(accel), 2),
                "angle": round(float(angle), 1),
                "vx": round(float(vx), 2),
                "vy": round(float(vy), 2)
            })
            person_id += 1

        # 6. Draw Visual Annotations on Frame
        annotated_frame = frame_resized.copy()

        # Render Density Heatmap if persons detected
        if len(persons) > 0:
            heatmap = np.zeros((target_h, target_w), dtype=np.float32)
            for p in persons:
                cx, cy = p["x"] + p["w"] // 2, p["y"] + p["h"] // 2
                cv2.circle(heatmap, (cx, cy), 30, 1.0, -1)

            heatmap_blur = cv2.GaussianBlur(heatmap, (35, 35), 0)
            heatmap_norm = cv2.normalize(heatmap_blur, None, 0, 255, cv2.NORM_MINMAX, dtype=cv2.CV_8U)
            color_heatmap = cv2.applyColorMap(heatmap_norm, cv2.COLORMAP_JET)

            annotated_frame = cv2.addWeighted(annotated_frame, 0.82, color_heatmap, 0.18, 0)

        # Draw Person Bounding Boxes & Motion Vectors
        for p in persons:
            x, y, w, h = p["x"], p["y"], p["w"], p["h"]
            speed = p["speed"]
            color = (0, 0, 239) if speed > 8.0 else ((0, 165, 255) if speed > 4.0 else (0, 230, 118))

            cv2.rectangle(annotated_frame, (x, y), (x + w, y + h), color, 2)
            cv2.rectangle(annotated_frame, (x, max(0, y - 16)), (x + 35, max(16, y)), color, -1)
            cv2.putText(annotated_frame, f"P{p['id']}", (x + 3, max(12, y - 4)), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 255), 1)

            vx_end = int(x + w // 2 + p["vx"] * 4)
            vy_end = int(y + h // 2 + p["vy"] * 4)
            cv2.arrowedLine(annotated_frame, (x + w // 2, y + h // 2), (vx_end, vy_end), (255, 255, 255), 1, tipLength=0.3)

        return annotated_frame, persons, round(float(avg_flow), 2)
