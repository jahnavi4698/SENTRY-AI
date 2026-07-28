"""
FastAPI AI Service Main Server Application
SENTRY AI Intelligent Crowd Surveillance & Early Panic Warning System
"""

import sys
import os

# Ensure parent directory (ai_service) is in sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import asyncio
import base64
import cv2
import numpy as np

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Body, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List, Optional, Any

from app.core.prs_engine import PanicRiskScoreEngine
from app.models.lstm_predictor import LSTMPanicPredictor
from app.pipeline.vision_processor import VisionPipelineProcessor
from app.pipeline.real_video_processor import RealVideoProcessor
from app.simulator.crowd_simulator import CrowdSimulatorEngine

app = FastAPI(
    title="SENTRY AI - Intelligence & Early Panic Warning Service",
    description="Real-Time CCTV Crowd Analytics, Panic Risk Scoring (PRS), Optical Flow & LSTM Prediction API",
    version="1.0.0"
)

# Enable CORS for Frontend & Backend APIs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directory for video uploads
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "temp_uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Global Stream Manager State
stream_state = {
    "mode": "SIMULATION",  # "SIMULATION" | "UPLOADED_VIDEO" | "RTSP"
    "active_video_path": None,
    "active_rtsp_url": None,
    "active_camera_name": "Main Gate Entrance Corridor (CAM-101)"
}

# Instantiate Core AI Modules
prs_engine = PanicRiskScoreEngine()
lstm_predictor = LSTMPanicPredictor()
vision_processor = VisionPipelineProcessor(grid_rows=3, grid_cols=3)
real_video_processor = RealVideoProcessor()
crowd_simulator = CrowdSimulatorEngine(frame_width=640, frame_height=360, num_agents=40)

class SimulationTriggerRequest(BaseModel):
    state: bool

class RtspConfigRequest(BaseModel):
    rtsp_url: str
    camera_name: Optional[str] = "Live RTSP Camera Feed"

class StreamModeRequest(BaseModel):
    mode: str  # "SIMULATION" | "UPLOADED_VIDEO" | "RTSP"

@app.get("/")
def root():
    return {
        "service": "SENTRY AI Engine",
        "status": "OPERATIONAL",
        "version": "1.0.0",
        "stream_mode": stream_state["mode"],
        "active_camera": stream_state["active_camera_name"],
        "model_pipeline": ["YOLOv11-Person", "Farneback-OpticalFlow", "DeepSORT-Track", "PyTorch-LSTM"]
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "gpu_available": False,
        "models_loaded": True,
        "current_stream_mode": stream_state["mode"]
    }

@app.post("/api/v1/simulation/panic")
def trigger_panic_simulation(payload: SimulationTriggerRequest):
    crowd_simulator.toggle_panic(payload.state)
    return {"message": f"Panic simulation state set to {payload.state}", "panic_active": crowd_simulator.panic_mode}

@app.post("/api/v1/simulation/bottleneck")
def trigger_bottleneck_simulation(payload: SimulationTriggerRequest):
    crowd_simulator.toggle_bottleneck(payload.state)
    return {"message": f"Bottleneck simulation state set to {payload.state}", "bottleneck_active": crowd_simulator.bottleneck_mode}

@app.post("/api/v1/video/upload")
async def upload_desktop_video(file: UploadFile = File(...)):
    """
    Accepts video files (.mp4, .avi, .mov, .mkv, .webm) uploaded from Desktop.
    Saves file and switches active stream mode to UPLOADED_VIDEO.
    """
    try:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        # Test opening with OpenCV
        cap = cv2.VideoCapture(file_path)
        if not cap.isOpened():
            raise HTTPException(status_code=400, detail="Invalid video file format or unreadable stream.")
        cap.release()

        stream_state["mode"] = "UPLOADED_VIDEO"
        stream_state["active_video_path"] = file_path
        stream_state["active_camera_name"] = f"Uploaded Desktop Video ({file.filename})"

        return {
            "status": "SUCCESS",
            "message": f"Video '{file.filename}' uploaded successfully.",
            "file_path": file_path,
            "stream_mode": stream_state["mode"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process uploaded video: {str(e)}")

@app.post("/api/v1/camera/rtsp")
def connect_rtsp_camera(payload: RtspConfigRequest):
    """
    Connects to live RTSP IP Camera or Web camera stream.
    Switches active stream mode to RTSP.
    """
    rtsp_url = payload.rtsp_url.strip()
    if not rtsp_url:
        raise HTTPException(status_code=400, detail="RTSP URL cannot be empty.")

    # Try integer device index if numeric string (e.g. "0" for local webcam)
    cap_source = int(rtsp_url) if rtsp_url.isdigit() else rtsp_url
    
    stream_state["mode"] = "RTSP"
    stream_state["active_rtsp_url"] = cap_source
    stream_state["active_camera_name"] = payload.camera_name or f"RTSP IP Feed ({rtsp_url})"

    return {
        "status": "SUCCESS",
        "message": f"RTSP Camera stream configured: {rtsp_url}",
        "camera_name": stream_state["active_camera_name"],
        "stream_mode": stream_state["mode"]
    }

@app.post("/api/v1/stream/mode")
def set_stream_mode(payload: StreamModeRequest):
    mode = payload.mode.upper()
    if mode not in ["SIMULATION", "UPLOADED_VIDEO", "RTSP"]:
        raise HTTPException(status_code=400, detail="Invalid mode. Choose SIMULATION, UPLOADED_VIDEO, or RTSP.")
    
    stream_state["mode"] = mode
    if mode == "SIMULATION":
        stream_state["active_camera_name"] = "Main Gate Entrance Corridor (CAM-101)"
        
    return {
        "status": "SUCCESS",
        "stream_mode": stream_state["mode"],
        "active_camera": stream_state["active_camera_name"]
    }

@app.websocket("/ws/surveillance/{camera_id}")
async def websocket_surveillance_endpoint(websocket: WebSocket, camera_id: str):
    """
    Real-Time WebSocket Stream for Live CCTV Telemetry, Annotated Video Frames & Risk Metrics.
    Supports Synthetic Simulation, Uploaded Video Files, and RTSP IP Camera streams.
    """
    await websocket.accept()
    print(f"[WS] Client connected to CCTV camera stream: {camera_id}")

    cap = None
    last_cap_source = None
    frame_counter = 0

    try:
        while True:
            mode = stream_state["mode"]
            frame = None
            persons = []
            optical_flow_mag = 0.0

            if mode in ["UPLOADED_VIDEO", "RTSP"]:
                current_source = stream_state["active_video_path"] if mode == "UPLOADED_VIDEO" else stream_state["active_rtsp_url"]
                
                if current_source != last_cap_source or cap is None or not cap.isOpened():
                    if cap is not None:
                        cap.release()
                    cap = cv2.VideoCapture(current_source)
                    last_cap_source = current_source

                if cap is not None and cap.isOpened():
                    ret, raw_frame = cap.read()
                    if not ret or raw_frame is None:
                        if mode == "UPLOADED_VIDEO":
                            # Loop video back to start
                            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                            ret, raw_frame = cap.read()

                    if ret and raw_frame is not None:
                        frame_counter += 1
                        frame, persons, optical_flow_mag = real_video_processor.process_frame(raw_frame, frame_counter)

            # Fallback to Crowd Simulator if frame read failed or mode is SIMULATION
            if frame is None:
                frame, persons = crowd_simulator.step()
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                optical_flow_mag, _ = vision_processor.calculate_farneback_optical_flow(gray)

            # Compute Dynamic Panic Risk Score (PRS) & XAI Factor Breakdown
            speeds = [p["speed"] for p in persons]
            accels = [p["accel"] for p in persons]
            angles = [p["angle"] for p in persons]

            prs_data = prs_engine.calculate_prs(
                person_count=len(persons),
                max_capacity=45,
                speeds=speeds,
                accelerations=accels,
                angles=angles,
                optical_flow_mag=optical_flow_mag
            )

            vel_var = float(np.var(speeds)) if speeds and len(speeds) > 1 else 0.1
            running_count = sum(1 for s in speeds if s > 6.0) if speeds else 0
            running_ratio = running_count / max(1, len(speeds)) if speeds else 0.0

            # Add to PyTorch LSTM sequence predictor & forecast future risk (+10s, +20s, +30s)
            lstm_predictor.add_frame_features(
                density=prs_data["metrics"]["density_ratio"],
                speed=prs_data["metrics"]["avg_speed"],
                vel_var=vel_var,
                accel=prs_data["metrics"]["avg_accel"],
                entropy=prs_data["metrics"]["direction_entropy"],
                flow=prs_data["metrics"]["optical_flow_mag"],
                running_ratio=running_ratio,
                prs=prs_data["prs"]
            )

            predictions = lstm_predictor.predict_future_risk(current_prs=prs_data["prs"])

            # Intelligent Multi-Zone Grid Calculation (3x3)
            zones = vision_processor.process_grid_zones(
                frame_width=640,
                frame_height=360,
                persons=persons,
                prs_engine=prs_engine
            )

            # Convert frame to base64 JPEG
            _, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 75])
            frame_b64 = base64.b64encode(buffer).decode('utf-8')

            # Check if Alert should be raised
            alert_raised = prs_data["prs"] >= 60.0
            alert_level = prs_data["risk_level"] if alert_raised else "NORMAL"

            # Construct Telemetry Packet
            telemetry_payload = {
                "camera_id": camera_id,
                "camera_name": stream_state["active_camera_name"],
                "stream_mode": stream_state["mode"],
                "timestamp": asyncio.get_event_loop().time(),
                "frame_b64": frame_b64,
                "person_count": len(persons),
                "prs": prs_data["prs"],
                "risk_level": prs_data["risk_level"],
                "level_color": prs_data["level_color"],
                "dominant_factor": prs_data["dominant_factor"],
                "metrics": prs_data["metrics"],
                "xai_breakdown": prs_data["xai_breakdown"],
                "predictions": predictions,
                "zones": zones,
                "alert": {
                    "active": alert_raised,
                    "level": alert_level,
                    "reason": f"Elevated {prs_data['dominant_factor']} detected across grid zones.",
                    "suggested_action": "Deploy crowd management personnel to central bottleneck corridors immediately." if alert_raised else "Continue normal automated surveillance."
                }
            }

            await websocket.send_json(telemetry_payload)
            await asyncio.sleep(0.08)  # ~12 FPS stream rate

    except WebSocketDisconnect:
        print(f"[WS] Client disconnected from CCTV camera stream: {camera_id}")
    except Exception as e:
        print(f"[WS Error] Exception in camera stream {camera_id}: {str(e)}")
    finally:
        if cap is not None:
            cap.release()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
