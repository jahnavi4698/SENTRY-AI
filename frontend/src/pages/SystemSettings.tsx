import React, { useState } from 'react';
import { Settings, Sliders, Bell, Cpu, Save } from 'lucide-react';

export const SystemSettings: React.FC = () => {
  const [criticalPrs, setCriticalPrs] = useState(60.0);
  const [lstmWindow, setLstmWindow] = useState(30);

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between glass-panel p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white">SYSTEM & AI ALGORITHM CONFIGURATION</h2>
          <p className="text-xs text-slate-400 font-mono">Fine-Tune Dynamic Panic Risk Formula & PyTorch Model Hyperparameters</p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider flex items-center space-x-2">
            <Sliders className="w-4 h-4" />
            <span>Panic Risk Score Thresholds</span>
          </h3>

          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300 justify-between flex">
              <span>Critical Alarm PRS Trigger Score</span>
              <span className="font-bold text-red-400">{criticalPrs} / 100</span>
            </label>
            <input
              type="range"
              min="40"
              max="90"
              step="1"
              value={criticalPrs}
              onChange={(e) => setCriticalPrs(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-800">
          <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider flex items-center space-x-2">
            <Cpu className="w-4 h-4" />
            <span>LSTM Predictor Parameters</span>
          </h3>

          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300 justify-between flex">
              <span>Sliding Window Horizon (Frames)</span>
              <span className="font-bold text-indigo-300">{lstmWindow} Frames</span>
            </label>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={lstmWindow}
              onChange={(e) => setLstmWindow(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>
        </div>

        <button
          onClick={() => alert('Settings Saved to Backend Config')}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-indigo-600/30"
        >
          <Save className="w-4 h-4" />
          <span>SAVE SYSTEM CONFIGURATION</span>
        </button>
      </div>
    </div>
  );
};
