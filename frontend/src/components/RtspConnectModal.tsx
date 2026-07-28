import React, { useState } from 'react';
import { Video, X, Wifi, AlertCircle, CheckCircle } from 'lucide-react';
import { connectRtspCamera } from '../services/api';

interface RtspConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const RtspConnectModal: React.FC<RtspConnectModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [rtspUrl, setRtspUrl] = useState('rtsp://admin:password@192.168.1.100:554/stream1');
  const [cameraName, setCameraName] = useState('North Entrance RTSP Camera');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rtspUrl.trim()) {
      setError('Please enter a valid RTSP Stream URL.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await connectRtspCamera(rtspUrl.trim(), cameraName.trim());
      setSuccess(res.message || 'Connected to RTSP stream successfully!');
      setTimeout(() => {
        setLoading(false);
        if (onSuccess) onSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setLoading(false);
      setError(err.response?.data?.detail || 'Failed to connect to RTSP stream.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg glass-panel rounded-2xl p-6 space-y-6 border border-slate-700/60 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Connect RTSP IP Camera</h3>
              <p className="text-xs text-slate-400 font-mono">Stream live video from CCTV / RTSP / Web Cameras</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-300 font-semibold block">CAMERA LABEL NAME</label>
            <input
              type="text"
              value={cameraName}
              onChange={(e) => setCameraName(e.target.value)}
              placeholder="e.g. North Gate Entrance RTSP 01"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-300 font-semibold block">RTSP / STREAM URL</label>
            <input
              type="text"
              value={rtspUrl}
              onChange={(e) => setRtspUrl(e.target.value)}
              placeholder="rtsp://admin:password@192.168.1.100:554/live"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
            />
            <p className="text-[10px] text-slate-500 font-mono">
              Supported: RTSP URLs (rtsp://...), HTTP Streams (http://...), or local webcam index ("0", "1").
            </p>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-mono font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
            >
              CANCEL
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <span>CONNECTING...</span>
              ) : (
                <>
                  <Video className="w-4 h-4" />
                  <span>START RTSP STREAM</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
