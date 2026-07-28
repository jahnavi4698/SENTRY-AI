import React, { useState, useRef } from 'react';
import { Upload, X, FileVideo, AlertCircle, CheckCircle } from 'lucide-react';
import { uploadDesktopVideo } from '../services/api';

interface UploadVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UploadVideoModal: React.FC<UploadVideoModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a video file to upload.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await uploadDesktopVideo(selectedFile);
      setSuccess(res.message || 'Video uploaded and AI analysis started!');
      setTimeout(() => {
        setLoading(false);
        if (onSuccess) onSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setLoading(false);
      setError(err.response?.data?.detail || 'Failed to upload video file.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg glass-panel rounded-2xl p-6 space-y-6 border border-slate-700/60 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Upload Video File from Desktop</h3>
              <p className="text-xs text-slate-400 font-mono">Process local surveillance video for AI PRS Analysis</p>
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

          {/* File Dropzone Area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 hover:border-indigo-500/60 rounded-2xl p-6 flex flex-col items-center justify-center space-y-3 cursor-pointer bg-slate-900/50 hover:bg-slate-900/80 transition-all group"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/avi,video/mov,video/mkv,video/webm"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:scale-110 transition-transform">
              <FileVideo className="w-8 h-8" />
            </div>

            {selectedFile ? (
              <div className="text-center space-y-1">
                <span className="text-xs font-bold text-white block">{selectedFile.name}</span>
                <span className="text-[10px] text-indigo-400 font-mono">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze
                </span>
              </div>
            ) : (
              <div className="text-center space-y-1">
                <span className="text-xs font-bold text-slate-200 block">Click to select video file from Desktop</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Supports MP4, AVI, MOV, MKV, WEBM video formats
                </span>
              </div>
            )}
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
              disabled={loading || !selectedFile}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <span>UPLOADING & PROCESSING...</span>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>UPLOAD & START AI STREAM</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
