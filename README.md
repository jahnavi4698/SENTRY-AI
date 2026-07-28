# SENTRY AI — AI-Powered Intelligent Crowd Surveillance and Early Panic Warning System

> **Enterprise-Grade Real-Time CCTV Crowd Analytics, Proprietary Panic Risk Scoring (PRS), Optical Flow Velocity Tracking, and 30-Second PyTorch LSTM Early Warning Platform.**

---

## Executive Summary & System Objectives

Traditional crowd management systems act **reactively**—detecting stampedes or crowding incidents *after* physical injury or panic escalation has occurred. **SENTRY AI** shifts surveillance from post-event forensics to **proactive early prevention**. 

By continuously analyzing CCTV / RTSP video feeds, SENTRY AI calculates a dynamic **Panic Risk Score (PRS)**, partitions camera views into **Intelligent Spatial Zones ($3\times3$, $4\times4$)**, and employs a **PyTorch LSTM Neural Network** to forecast panic risk **10 to 30 seconds before escalation**.

```
┌─────────────────┐     ┌──────────────────────┐     ┌────────────────────────┐
│ Live CCTV /     │ ──> │ Python AI Service    │ ──> │ Dynamic Panic Risk     │
│ RTSP / Synthetic│     │ YOLOv11 + Optical    │     │ Score (PRS) Engine     │
│ Simulation      │     │ Flow + Farneback     │     │ & PyTorch LSTM Model   │
└─────────────────┘     └──────────────────────┘     └────────────────────────┘
                                   │                              │
                                   ▼                              ▼
                        ┌──────────────────────┐     ┌────────────────────────┐
                        │ Express Backend API  │ ──> │ Socket.io WebSockets   │
                        │ Node.js/TS + MongoDB │     │ Real-time Telemetry    │
                        └──────────────────────┘     └────────────────────────┘
                                   │                              │
                                   ▼                              ▼
                        ┌─────────────────────────────────────────────┐
                        │ Enterprise React Security Command Center UI │
                        │ (Live Canvas, Heatmaps, XAI, Forensic PDF)  │
                        └─────────────────────────────────────────────┘
```

---

## 1. Mathematical Formulation of Panic Risk Score (PRS)

The proprietary **Panic Risk Score ($PRS \in [0, 100]$)** evaluates crowd dynamics every second across 10 non-linear spatial-kinetic metrics:

$$PRS = \min\left(100, \sum_{i=1}^{10} w_i \cdot \Phi_i(x_i)\right)$$

Where $w_i$ represents normalized weights ($\sum w_i = 1.0$) and $\Phi_i(x_i)$ represents activation mappings:

| Metric | Symbol | Weight ($w_i$) | Formulation / Description |
|---|---|---|---|
| **Crowd Density** | $D$ | 0.15 | Ratio of detected persons to physical zone capacity: $\Phi(D) = \min(100, \frac{N}{N_{max}} \times 100)$ |
| **Average Movement Speed** | $V_{avg}$ | 0.12 | Quadratic kinetic energy term scaling rapid motion |
| **Acceleration Spikes** | $A_{avg}$ | 0.10 | Sudden velocity rate of change ($\Delta V / \Delta t$) denoting sudden burst running |
| **Direction Entropy** | $H_{dir}$ | 0.15 | Shannon Entropy across 8 angle quantization bins: $H = -\sum P(x)\log_2 P(x)$ |
| **Optical Flow Magnitude** | $M_{of}$ | 0.13 | Dense pixel displacement vector intensity via Farneback algorithm |
| **Congestion Bottleneck** | $C_{lvl}$ | 0.10 | Localized spatial density clustering near choke points |
| **Motion Variance** | $\sigma^2_m$ | 0.08 | Kinetic velocity field turbulence: $\text{Var}(V)$ |
| **Spatial Anomaly Score** | $S_{abn}$ | 0.07 | Deep spatial feature variance |
| **Temporal History** | $P_{hist}$ | 0.05 | 30-second Exponential Moving Average (EMA) trend |
| **Zone Criticality** | $Z_{risk}$ | 0.05 | Strategic location multiplier (turnstile vs exit corridor) |

### Risk Level Classifications
- **0 – 20 (SAFE - Neon Green)**: Normal foot traffic, uniform walking speed.
- **21 – 40 (LOW - Blue)**: Mild crowding, steady vector direction.
- **41 – 60 (MEDIUM - Amber)**: Bottleneck formation, localized speed drop.
- **61 – 80 (HIGH - Orange)**: Directional disorder, acceleration spikes.
- **81 – 100 (CRITICAL - Blinking Red Alarm)**: Impending stampede/panic escalation risk.

---

## 2. Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Chart.js, Recharts, Lucide Icons, Socket.io Client, Axios.
- **Backend API**: Node.js, Express.js, TypeScript, MongoDB / Mongoose, JWT Access & Refresh Tokens, RBAC Authorization, PDFKit (Forensic PDF Generator), CSV Exporter, Helmet, Express Rate Limit.
- **AI Microservice**: Python 3.10, FastAPI, OpenCV, PyTorch, NumPy, SciPy, Farneback Optical Flow, DeepSORT tracking pipeline, Built-in High-Fidelity Synthetic Telemetry Simulator.
- **DevOps**: Docker, Docker Compose.

---

## 3. Project Directory Structure

```
ai-crowd-surveillance-system/
├── ai_service/                  # Python FastAPI AI Pipeline & Simulator
│   ├── app/
│   │   ├── core/               # PRS Engine & XAI Attribution Calculator
│   │   ├── models/             # PyTorch LSTM 30s Time-Series Predictor
│   │   ├── pipeline/           # OpenCV Farneback Optical Flow & Multi-Zone Grid
│   │   ├── simulator/          # High-Fidelity Live Synthetic Video Simulator
│   │   └── main.py             # FastAPI App & WebSockets Endpoint
│   ├── requirements.txt
│   └── Dockerfile
├── backend/                     # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── controllers/        # Auth, Camera, Alert, Analytics, Report Controllers
│   │   ├── middleware/         # JWT Auth & Role-Based Access Control (RBAC)
│   │   ├── models/             # Mongoose Schemas (User, Camera, Alert, Incident)
│   │   ├── routes/             # Express API Endpoints
│   │   ├── services/           # PDF & CSV Forensic Report Exporter
│   │   ├── websockets/         # Socket.io Telemetry Bridge Server
│   │   └── server.ts
│   ├── package.json
│   └── Dockerfile
├── frontend/                    # React + Vite + TypeScript Command Center
│   ├── src/
│   │   ├── components/         # PRSGauge, XAIModal, ZoneGridOverlay, PredictiveChart, AlertBanner
│   │   ├── pages/              # ExecutiveDashboard, LiveSurveillance, ZoneAnalytics, AlertCenter, CameraManager, IncidentReports, UserManagement, SystemSettings
│   │   ├── services/           # Socket.io Client & Axios API Client
│   │   ├── types/              # Shared TypeScript Contracts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml           # Microservices Orchestrator
└── README.md                    # Technical & Placement Guide
```

---

## 4. Local Quickstart Guide

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- MongoDB (Optional — application automatically operates with in-memory fallback)

### Step 1: Launch Python AI Microservice
```bash
cd ai_service
pip install -r requirements.txt
python app/main.py
```
*FastAPI server starts at `http://localhost:8000` with WebSocket telemetry at `ws://localhost:8000/ws/surveillance/CAM-101`.*

### Step 2: Launch Express Backend API
```bash
cd backend
npm install
npm run dev
```
*Backend API starts at `http://localhost:5000` and initializes the Socket.io bridge.*

### Step 3: Launch React Security Command Center
```bash
cd frontend
npm install
npm run dev
```
*Vite dev server starts at `http://localhost:3000`.*

---

## 5. Docker Deployment

Launch all microservices (Frontend, Backend, AI Service, MongoDB) with a single command:

```bash
docker-compose up --build
```

Access the Command Center UI at `http://localhost:3000`.

---

## 6. Placement & Interview Defense Q&A Guide

### Q1: Why use Optical Flow (Farneback) over plain bounding box detection?
**Answer**: Person detection bounding boxes provide spatial counts ($N$), but lack fine-grained pixel-level kinetic velocity fields. Farneback dense Optical Flow calculates vector displacement for every pixel, enabling early detection of sudden directional shifts and micro-turbulence even when individuals overlap in crowded choke points.

### Q2: How does the PyTorch LSTM predict panic risk 10–30 seconds ahead?
**Answer**: We maintain a sliding window sequence buffer of trailing 30 frames containing normalized spatial-kinetic vectors $[D, V_{avg}, A_{avg}, H_{dir}, M_{of}, \text{PRS}]$. The 2-layer LSTM temporal network learns non-linear sequence transitions to forecast future trajectory points ($PRS_{t+10s}, PRS_{t+20s}, PRS_{t+30s}$).

### Q3: What is the Explainable AI (XAI) breakdown?
**Answer**: Surveillance operators cannot trust a black-box model score during emergencies. SENTRY AI calculates mathematical attribution weights showing exact percentage contributions (e.g. "Direction Entropy contributed 35%, Acceleration Spikes 25%"), allowing operators to verify *why* an alert fired.
