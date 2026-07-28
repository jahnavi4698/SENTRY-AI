import React, { useState } from 'react';
import { PRSGauge } from '../components/PRSGauge';
import { PredictiveChart } from '../components/PredictiveChart';
import { ZoneGridOverlay } from '../components/ZoneGridOverlay';
import { UploadVideoModal } from '../components/UploadVideoModal';
import { RtspConnectModal } from '../components/RtspConnectModal';
import { TelemetryData } from '../types';
import { Users, Activity, Flame, ShieldAlert, Zap, Layers, Play, Upload, Wifi, Video, RefreshCw } from 'lucide-react';
import { triggerSimulationPanic, triggerSimulationBottleneck, setStreamMode } from '../services/api';

interface ExecutiveDashboardProps {
  telemetry: TelemetryData | null;
  history: Array<{ time: string; prs: number }>;
  onInspectXai: () => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  telemetry,
  history,
  onInspectXai
}) => {
  const [showGridOverlay, setShowGridOverlay] = useState(true);
  const [panicActive, setPanicActive] = useState(false);
  const [bottleneckActive, setBottleneckActive] = useState(false);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isRtspModalOpen, setIsRtspModalOpen] = useState(false);

  const prs = telemetry?.prs ?? 18.5;
  const riskLevel = telemetry?.risk_level ?? 'SAFE';
  const levelColor = telemetry?.level_color ?? '#10B981';
  const dominantFactor = telemetry?.dominant_factor ?? 'Normal Traffic Flow';
  const frameB64 = telemetry?.frame_b64;
  const activeCameraName = (telemetry as any)?.camera_name || 'Main Gate Entrance Corridor (CAM-101)';
  const streamMode = (telemetry as any)?.stream_mode || 'SIMULATION';

  const handlePanicToggle = async () => {
    const nextState = !panicActive;
    setPanicActive(nextState);
    if (nextState) setBottleneckActive(false);
    await triggerSimulationPanic(nextState);
  };

  const handleBottleneckToggle = async () => {
    const nextState = !bottleneckActive;
    setBottleneckActive(nextState);
    if (nextState) setPanicActive(false);
    await triggerSimulationBottleneck(nextState);
  };

  const handleResetToSimulation = async () => {
    await setStreamMode('SIMULATION');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Stream Source Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 glass-panel p-5 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>COMMAND CENTER — EXECUTIVE SURVEILLANCE</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center space-x-2">
            <span>Target: {activeCameraName}</span>
            <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
              MODE: {streamMode}
            </span>
          </p>
        </div>

        {/* Action Controls: RTSP, Video Upload, Simulation & XAI */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Desktop Video</span>
          </button>

          <button
            onClick={() => setIsRtspModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Connect RTSP IP Stream</span>
          </button>

          {streamMode !== 'SIMULATION' && (
            <button
              onClick={handleResetToSimulation}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center space-x-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Simulator</span>
            </button>
          )}

          <button
            onClick={handleBottleneckToggle}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 border transition-all ${
              bottleneckActive
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{bottleneckActive ? 'Bottleneck ACTIVE' : 'Simulate Bottleneck'}</span>
          </button>

          <button
            onClick={handlePanicToggle}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center space-x-1.5 border transition-all ${
              panicActive
                ? 'bg-red-600 border-red-500 text-white critical-alarm-pulse'
                : 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{panicActive ? 'PANIC ACTIVE' : 'Simulate Panic'}</span>
          </button>

          <button
            onClick={onInspectXai}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            Explain AI
          </button>
        </div>
      </div>

      {/* Main Grid: Video Stream & PRS Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live CCTV Stream (2 cols) */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-4 flex flex-col space-y-3 relative">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center space-x-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse"></span>
              <span className="text-xs font-bold text-slate-200">LIVE FEED: {activeCameraName}</span>
            </div>

            <button
              onClick={() => setShowGridOverlay(!showGridOverlay)}
              className="text-[10px] font-mono px-2 py-1 rounded bg-slate-800/80 text-slate-300 border border-slate-700 hover:bg-slate-700"
            >
              Grid Overlay: {showGridOverlay ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Video Frame Canvas / Image */}
          <div className="relative aspect-video rounded-xl bg-black overflow-hidden border border-slate-800 flex items-center justify-center">
            {frameB64 ? (
              <img
                src={`data:image/jpeg;base64,${frameB64}`}
                alt="Live AI CCTV Feed"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center space-y-2 text-slate-500">
                <Play className="w-8 h-8 animate-pulse" />
                <span className="text-xs font-mono">Initializing Stream Telemetry...</span>
              </div>
            )}

            {/* Intelligent Zone Grid Overlay */}
            {showGridOverlay && telemetry?.zones && (
              <ZoneGridOverlay zones={telemetry.zones} />
            )}
          </div>

          {/* Telemetry Real-Time Metrics Strip */}
          <div className="grid grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">PERSON COUNT</span>
              <span className="text-lg font-bold font-mono text-white">{telemetry?.person_count ?? 40}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">AVG SPEED</span>
              <span className="text-lg font-bold font-mono text-indigo-400">{telemetry?.metrics?.avg_speed ?? 2.1} px/f</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">DIR ENTROPY</span>
              <span className="text-lg font-bold font-mono text-amber-400">{telemetry?.metrics?.direction_entropy ?? 0.35}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">OPTICAL FLOW</span>
              <span className="text-lg font-bold font-mono text-cyan-400">{telemetry?.metrics?.optical_flow_mag ?? 1.8}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Panic Risk Score & Predictive Analysis */}
        <div className="space-y-6">
          {/* PRS Score Circular Gauge Card */}
          <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">DYNAMIC PANIC RISK SCORE</h3>

            <PRSGauge
              score={prs}
              riskLevel={riskLevel}
              levelColor={levelColor}
              dominantFactor={dominantFactor}
              size={190}
            />
          </div>

          {/* 30-Second PyTorch LSTM Predictive Trajectory */}
          <PredictiveChart
            currentPrs={prs}
            predictions={telemetry?.predictions}
            history={history}
          />
        </div>
      </div>

      {/* Modals for Desktop Upload and RTSP Stream */}
      <UploadVideoModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />

      <RtspConnectModal
        isOpen={isRtspModalOpen}
        onClose={() => setIsRtspModalOpen(false)}
      />
    </div>
  );
};
