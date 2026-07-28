import React from 'react';
import { AlertOctagon, CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AlertBannerProps {
  activeAlert: {
    alertId?: string;
    cameraName?: string;
    prs: number;
    riskLevel: string;
    reason: string;
    suggestedAction: string;
  } | null;
  onAcknowledge: () => void;
  onInspectXai: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  activeAlert,
  onAcknowledge,
  onInspectXai
}) => {
  if (!activeAlert || activeAlert.prs < 60.0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="w-full bg-gradient-to-r from-red-950/90 via-red-900/95 to-red-950/90 border-b-2 border-red-500 text-white px-6 py-3 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 critical-alarm-pulse z-30"
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-red-600/30 border border-red-400/40 text-red-400 shrink-0">
            <AlertOctagon className="w-6 h-6 animate-pulse" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-600 text-white uppercase tracking-wider">
                {activeAlert.riskLevel} PANIC ALERT
              </span>
              <span className="text-xs font-mono text-red-300">
                PRS: {activeAlert.prs.toFixed(1)} / 100
              </span>
              <span className="text-xs font-semibold text-slate-200">
                [{activeAlert.cameraName || 'CCTV Gate 1'}]
              </span>
            </div>

            <p className="text-xs text-red-100/90 mt-0.5 font-medium">
              {activeAlert.reason} — <span className="underline italic">{activeAlert.suggestedAction}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={onInspectXai}
            className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
          >
            Explain AI Factors
          </button>

          <button
            onClick={onAcknowledge}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-red-600/40 transition-transform active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Acknowledge</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
