import React, { useState } from 'react';
import { Camera, Plus, Trash2, Edit, CheckCircle, Wifi, Upload } from 'lucide-react';
import { Camera as CameraType } from '../types';
import { RtspConnectModal } from '../components/RtspConnectModal';
import { UploadVideoModal } from '../components/UploadVideoModal';

export const CameraManager: React.FC = () => {
  const [isRtspModalOpen, setIsRtspModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [cameras, setCameras] = useState<CameraType[]>([
    {
      cameraId: 'CAM-101',
      name: 'Main Gate Entrance Corridor',
      location: 'North Plaza Gate 1',
      rtspUrl: 'rtsp://simulator/cam101',
      resolution: '1920x1080',
      fps: 30,
      status: 'ONLINE',
      gridRows: 3,
      gridCols: 3,
      criticalPrsThreshold: 60.0,
      maxCapacity: 45,
      isSimulated: true
    },
    {
      cameraId: 'CAM-102',
      name: 'Central Turnstile Bottleneck',
      location: 'Concourse Level B',
      rtspUrl: 'rtsp://simulator/cam102',
      resolution: '1920x1080',
      fps: 30,
      status: 'ONLINE',
      gridRows: 3,
      gridCols: 3,
      criticalPrsThreshold: 55.0,
      maxCapacity: 50,
      isSimulated: true
    }
  ]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-5 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white">CAMERA HARDWARE & RTSP MANAGER</h2>
          <p className="text-xs text-slate-400 font-mono">Configure CCTV IP Feeds, Desktop Video Uploads & PRS Thresholds</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 font-bold text-xs flex items-center space-x-2 transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>UPLOAD VIDEO FILE</span>
          </button>

          <button
            onClick={() => setIsRtspModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-cyan-600/30 transition-all"
          >
            <Wifi className="w-4 h-4" />
            <span>REGISTER RTSP CAMERA</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cameras.map((cam) => (
          <div key={cam.cameraId} className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{cam.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">{cam.location} [{cam.cameraId}]</p>
                </div>
              </div>

              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center space-x-1">
                <CheckCircle className="w-3 h-3" />
                <span>ONLINE</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <span className="text-slate-400 text-[10px] block">RTSP STREAM SOURCE</span>
                <span className="text-slate-200 truncate block">{cam.rtspUrl}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">GRID RESOLUTION</span>
                <span className="text-slate-200">{cam.gridRows} x {cam.gridCols} Intelligent Matrix</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">MAX CAPACITY</span>
                <span className="text-slate-200">{cam.maxCapacity} People / Zone</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">CRITICAL THRESHOLD</span>
                <span className="text-red-400 font-bold">PRS ≥ {cam.criticalPrsThreshold}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <RtspConnectModal
        isOpen={isRtspModalOpen}
        onClose={() => setIsRtspModalOpen(false)}
      />

      <UploadVideoModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
};
