import React, { useState } from 'react';
import { TelemetryData } from '../types';
import { Maximize2, Minimize2, Video, Grid, Eye, Shield, AlertTriangle } from 'lucide-react';
import { ZoneGridOverlay } from '../components/ZoneGridOverlay';

interface LiveSurveillanceProps {
  telemetry: TelemetryData | null;
}

export const LiveSurveillance: React.FC<LiveSurveillanceProps> = ({ telemetry }) => {
  const [fullscreenCam, setFullscreenCam] = useState<string | null>(null);

  const cameras = [
    { id: 'CAM-101', name: 'Main Gate Entrance Corridor', location: 'North Plaza', prs: telemetry?.prs ?? 18.5, b64: telemetry?.frame_b64 },
    { id: 'CAM-102', name: 'Central Turnstile Bottleneck', location: 'Concourse B', prs: 32.0, b64: null },
    { id: 'CAM-103', name: 'South Exit Escalator Plaza', location: 'South Wing', prs: 24.1, b64: null },
    { id: 'CAM-104', name: 'VIP Promenade Walkway', location: 'Upper West', prs: 14.8, b64: null }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between glass-panel p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white">MULTI-CAMERA SURVEILLANCE GRID</h2>
          <p className="text-xs text-slate-400 font-mono">Simultaneous 4-Channel CCTV Stream Analysis & Zone Risk Monitor</p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
            4 / 4 CHANNELS ONLINE
          </span>
        </div>
      </div>

      {/* Camera Grid Layout */}
      <div className={`grid gap-6 ${fullscreenCam ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {cameras.map((cam) => {
          if (fullscreenCam && fullscreenCam !== cam.id) return null;

          return (
            <div
              key={cam.id}
              className={`glass-panel rounded-2xl p-4 flex flex-col space-y-3 relative ${
                fullscreenCam === cam.id ? 'h-[75vh]' : ''
              }`}
            >
              {/* Camera Header */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center space-x-2">
                  <Video className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold text-white">{cam.name} [{cam.id}]</span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-300">
                    PRS {cam.prs.toFixed(1)}
                  </span>
                  <button
                    onClick={() => setFullscreenCam(fullscreenCam === cam.id ? null : cam.id)}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                  >
                    {fullscreenCam === cam.id ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Feed Window */}
              <div className="relative aspect-video rounded-xl bg-black overflow-hidden border border-slate-800 flex items-center justify-center">
                {cam.b64 ? (
                  <img
                    src={`data:image/jpeg;base64,${cam.b64}`}
                    alt={cam.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center space-y-2 text-slate-600">
                    <Grid className="w-8 h-8 animate-pulse" />
                    <span className="text-xs font-mono">RTSP Stream Telemetry Simulated</span>
                  </div>
                )}

                {cam.id === 'CAM-101' && telemetry?.zones && (
                  <ZoneGridOverlay zones={telemetry.zones} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
