"""
Synthetic Live Crowd & Video Stream Simulator Engine
Generates realistic crowd movement scenarios (Normal Flow, Bottleneck Congestion, Sudden Panic Evacuation)
SENTRY AI Surveillance Platform
"""

import cv2
import numpy as np
import random
import math
import base64
from typing import Dict, List, Tuple, Any

class CrowdAgent:
    def __init__(self, agent_id: int, x: float, y: float, bounds_w: int, bounds_h: int):
        self.agent_id = agent_id
        self.x = x
        self.y = y
        self.vx = random.uniform(-1.5, 1.5)
        self.vy = random.uniform(-1.5, 1.5)
        self.speed = math.hypot(self.vx, self.vy)
        self.angle = math.degrees(math.atan2(self.vy, self.vx)) % 360
        self.accel = 0.0
        self.bounds_w = bounds_w
        self.bounds_h = bounds_h
        self.w = random.randint(20, 28)
        self.h = random.randint(45, 58)

    def update(self, panic_mode: bool = False, bottleneck: bool = False):
        prev_speed = self.speed

        if panic_mode:
            # Sudden high-speed chaotic motion in random directions
            if random.random() < 0.3:
                self.vx += random.uniform(-4.0, 4.0)
                self.vy += random.uniform(-4.0, 4.0)
            # Cap panic speed up to 14 px/frame
            speed_mag = math.hypot(self.vx, self.vy)
            if speed_mag > 14.0:
                self.vx = (self.vx / speed_mag) * 14.0
                self.vy = (self.vy / speed_mag) * 14.0
        elif bottleneck:
            # Slow congested movement toward center bottleneck
            cx, cy = self.bounds_w / 2.0, self.bounds_h / 2.0
            dx, dy = cx - self.x, cy - self.y
            dist = math.hypot(dx, dy) + 1e-5
            self.vx = (dx / dist) * random.uniform(0.3, 1.2) + random.uniform(-0.5, 0.5)
            self.vy = (dy / dist) * random.uniform(0.3, 1.2) + random.uniform(-0.5, 0.5)
        else:
            # Smooth normal walking with slight wander
            self.vx += random.uniform(-0.2, 0.2)
            self.vy += random.uniform(-0.2, 0.2)
            speed_mag = math.hypot(self.vx, self.vy)
            if speed_mag > 3.0:
                self.vx = (self.vx / speed_mag) * 3.0
                self.vy = (self.vy / speed_mag) * 3.0

        # Update positions & handle wall bounces
        self.x += self.vx
        self.y += self.vy

        if self.x < 10 or self.x > self.bounds_w - 30:
            self.vx *= -1
            self.x = max(10, min(self.bounds_w - 30, self.x))
        if self.y < 10 or self.y > self.bounds_h - 60:
            self.vy *= -1
            self.y = max(10, min(self.bounds_h - 60, self.y))

        self.speed = math.hypot(self.vx, self.vy)
        self.angle = math.degrees(math.atan2(self.vy, self.vx)) % 360
        self.accel = abs(self.speed - prev_speed)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.agent_id,
            "x": int(self.x),
            "y": int(self.y),
            "w": self.w,
            "h": self.h,
            "speed": round(float(self.speed), 2),
            "accel": round(float(self.accel), 2),
            "angle": round(float(self.angle), 1),
            "vx": round(float(self.vx), 2),
            "vy": round(float(self.vy), 2)
        }

class CrowdSimulatorEngine:
    def __init__(self, frame_width: int = 640, frame_height: int = 360, num_agents: int = 35):
        self.w = frame_width
        self.h = frame_height
        self.agents = [
            CrowdAgent(i+1, random.uniform(50, frame_width-50), random.uniform(50, frame_height-50), frame_width, frame_height)
            for i in range(num_agents)
        ]
        self.panic_mode = False
        self.bottleneck_mode = False
        self.frame_counter = 0

    def toggle_panic(self, state: bool):
        self.panic_mode = state
        if state:
            self.bottleneck_mode = False

    def toggle_bottleneck(self, state: bool):
        self.bottleneck_mode = state
        if state:
            self.panic_mode = False

    def step(self) -> Tuple[np.ndarray, List[Dict[str, Any]]]:
        self.frame_counter += 1
        
        # Periodic auto-fluctuation for simulation dynamism
        if self.frame_counter % 200 == 0 and not self.panic_mode:
            self.bottleneck_mode = not self.bottleneck_mode

        persons = []
        for agent in self.agents:
            agent.update(panic_mode=self.panic_mode, bottleneck=self.bottleneck_mode)
            persons.append(agent.to_dict())

        # Render Synthetic Frame with Canvas Dark Theme
        frame = np.full((self.h, self.w, 3), (22, 27, 34), dtype=np.uint8)

        # Draw grid background lines
        for x in range(0, self.w, 80):
            cv2.line(frame, (x, 0), (x, self.h), (35, 43, 54), 1)
        for y in range(0, self.h, 80):
            cv2.line(frame, (0, y), (self.w, y), (35, 43, 54), 1)

        # Render crowd heatmap density overlay
        heatmap = np.zeros((self.h, self.w), dtype=np.float32)
        for p in persons:
            cx, cy = p["x"] + p["w"] // 2, p["y"] + p["h"] // 2
            cv2.circle(heatmap, (cx, cy), 35, 1.0, -1)
        
        heatmap_blur = cv2.GaussianBlur(heatmap, (55, 55), 0)
        heatmap_norm = cv2.normalize(heatmap_blur, None, 0, 255, cv2.NORM_MINMAX, dtype=cv2.CV_8U)
        color_heatmap = cv2.applyColorMap(heatmap_norm, cv2.COLORMAP_JET)

        # Blend heatmap with base frame
        frame = cv2.addWeighted(frame, 0.75, color_heatmap, 0.25, 0)

        # Draw Person Bounding Boxes and Motion Velocity Vectors
        for p in persons:
            x, y, w, h = p["x"], p["y"], p["w"], p["h"]
            speed = p["speed"]
            
            # Color code box based on agent speed
            if speed > 8.0:
                color = (0, 0, 239)  # Red (High speed / running)
            elif speed > 4.0:
                color = (0, 165, 255)  # Orange
            else:
                color = (0, 230, 118)  # Neon Green

            # Bounding box
            cv2.rectangle(frame, (x, y), (x + w, y + h), color, 2)

            # Header ID tag
            cv2.rectangle(frame, (x, y - 16), (x + 35, y), color, -1)
            cv2.putText(frame, f"P{p['id']}", (x + 3, y - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 255), 1)

            # Motion Vector line
            vx_end = int(x + w//2 + p["vx"] * 4)
            vy_end = int(y + h//2 + p["vy"] * 4)
            cv2.arrowedLine(frame, (x + w//2, y + h//2), (vx_end, vy_end), (255, 255, 255), 1, tipLength=0.3)

        # Render Header Telemetry Overlay on video frame
        status_text = "MODE: CRITICAL PANIC ESCALATION" if self.panic_mode else ("MODE: BOTTLENECK CONGESTION" if self.bottleneck_mode else "MODE: NORMAL CROWD FLOW")
        status_color = (0, 0, 255) if self.panic_mode else ((0, 165, 255) if self.bottleneck_mode else (0, 255, 0))
        cv2.putText(frame, status_text, (15, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.55, status_color, 2)
        cv2.putText(frame, f"CROWD COUNT: {len(persons)} PPL", (self.w - 180, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (200, 220, 240), 1)

        return frame, persons

    def frame_to_base64(self, frame: np.ndarray) -> str:
        _, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 75])
        return base64.b64encode(buffer).decode('utf-8')
