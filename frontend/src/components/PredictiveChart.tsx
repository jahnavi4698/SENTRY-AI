import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { LSTMForecast } from '../types';

interface PredictiveChartProps {
  currentPrs: number;
  predictions?: LSTMForecast;
  history: Array<{ time: string; prs: number }>;
}

export const PredictiveChart: React.FC<PredictiveChartProps> = ({
  currentPrs,
  predictions,
  history
}) => {
  // Combine trailing 10s history with 30s future LSTM projections
  const p10 = predictions?.t_plus_10s ?? currentPrs;
  const p20 = predictions?.t_plus_20s ?? currentPrs;
  const p30 = predictions?.t_plus_30s ?? currentPrs;

  const chartData = [
    ...history.slice(-10),
    { time: '+10s (LSTM)', prs: p10, isForecast: true },
    { time: '+20s (LSTM)', prs: p20, isForecast: true },
    { time: '+30s (LSTM)', prs: p30, isForecast: true }
  ];

  return (
    <div className="w-full h-56 glass-panel rounded-2xl p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            30-Second Predictive Panic Trajectory (LSTM Time-Series)
          </h4>
          <p className="text-[10px] text-slate-400 font-mono">
            Proactive Forecast Status: <span className="text-indigo-400 font-semibold">{predictions?.trend || 'STABLE'}</span> (Confidence: {((predictions?.confidence || 0.9) * 100).toFixed(0)}%)
          </p>
        </div>

        <div className="flex items-center space-x-3 text-[10px] font-mono">
          <div className="flex items-center space-x-1">
            <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
            <span className="text-slate-300">Observed PRS</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="h-2 w-2 rounded-full bg-amber-400 border border-amber-300"></span>
            <span className="text-amber-300">LSTM Forecast</span>
          </div>
        </div>
      </div>

      <div className="w-full h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrs" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
            <XAxis dataKey="time" stroke="#64748B" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 100]} stroke="#64748B" tick={{ fontSize: 10 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              itemStyle={{ color: '#818CF8' }}
            />
            <ReferenceLine y={60} stroke="#EF4444" strokeDasharray="3 3" label={{ value: 'CRITICAL (60.0)', fill: '#EF4444', fontSize: 10 }} />
            <Area type="monotone" dataKey="prs" stroke="#6366F1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPrs)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
