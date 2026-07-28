import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, FileText, Search, Filter } from 'lucide-react';
import { Alert } from '../types';

interface AlertCenterProps {
  alerts: Alert[];
  onAcknowledge: (alertId: string) => void;
  onInspectXai: (alert: Alert) => void;
  onEmergencyTrigger: () => void;
}

export const AlertCenter: React.FC<AlertCenterProps> = ({
  alerts,
  onAcknowledge,
  onInspectXai,
  onEmergencyTrigger
}) => {
  const [filterLevel, setFilterLevel] = useState<string>('ALL');

  const filteredAlerts = alerts.filter((a) => {
    if (filterLevel === 'ALL') return true;
    return a.riskLevel === filterLevel;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white">ALERT COMMAND & LOG CENTER</h2>
          <p className="text-xs text-slate-400 font-mono">Real-Time Threat Detection History & Emergency Evacuation Protocols</p>
        </div>

        <button
          onClick={onEmergencyTrigger}
          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs flex items-center space-x-2 shadow-lg shadow-red-600/40 critical-alarm-pulse shrink-0"
        >
          <ShieldAlert className="w-4 h-4 animate-bounce" />
          <span>BROADCAST EMERGENCY EVACUATION ALARM</span>
        </button>
      </div>

      {/* Filter Strip */}
      <div className="flex items-center space-x-3 glass-panel p-3 rounded-xl overflow-x-auto text-xs">
        <Filter className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
        {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((level) => (
          <button
            key={level}
            onClick={() => setFilterLevel(level)}
            className={`px-3 py-1 rounded-lg font-mono transition-colors ${
              filterLevel === level
                ? 'bg-indigo-600 text-white font-bold'
                : 'bg-slate-800/60 text-slate-400 hover:text-white'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* Alerts Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400">
              <th className="p-4">ALERT ID</th>
              <th className="p-4">CAMERA SOURCE</th>
              <th className="p-4">PRS SCORE</th>
              <th className="p-4">RISK LEVEL</th>
              <th className="p-4">DOMINANT FACTOR</th>
              <th className="p-4">REASON & SUGGESTED ACTION</th>
              <th className="p-4 text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {filteredAlerts.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
                  No alerts match current filter criteria.
                </td>
              </tr>
            ) : (
              filteredAlerts.map((alert) => (
                <tr key={alert.alertId} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-mono font-bold text-indigo-400">{alert.alertId}</td>
                  <td className="p-4 font-medium text-white">{alert.cameraName}</td>
                  <td className="p-4 font-mono font-bold text-white">{alert.prs.toFixed(1)}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        alert.riskLevel === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : alert.riskLevel === 'HIGH'
                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      }`}
                    >
                      {alert.riskLevel}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-slate-300">{alert.dominantFactor}</td>
                  <td className="p-4 max-w-xs text-slate-300">
                    <div>{alert.reason}</div>
                    <div className="text-[10px] text-slate-400 italic mt-0.5">{alert.suggestedAction}</div>
                  </td>
                  <td className="p-4 text-right space-x-2 shrink-0">
                    <button
                      onClick={() => onInspectXai(alert)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono"
                    >
                      XAI
                    </button>
                    {!alert.isAcknowledged ? (
                      <button
                        onClick={() => onAcknowledge(alert.alertId)}
                        className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold"
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <span className="text-[10px] font-mono text-emerald-400 font-semibold">ACKNOWLEDGED</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
