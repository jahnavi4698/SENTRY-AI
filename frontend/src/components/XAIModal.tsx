import React from 'react';
import { X, HelpCircle, Activity, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface XAIModalProps {
  isOpen: boolean;
  onClose: () => void;
  prs: number;
  riskLevel: string;
  dominantFactor: string;
  xaiBreakdown: Record<string, number>;
}

export const XAIModal: React.FC<XAIModalProps> = ({
  isOpen,
  onClose,
  prs,
  riskLevel,
  dominantFactor,
  xaiBreakdown
}) => {
  if (!isOpen) return null;

  const totalWeightedSum = Object.values(xaiBreakdown).reduce((a, b) => a + b, 0) || 1;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-xl bg-[#131A26] border border-slate-700/60 rounded-2xl p-6 shadow-2xl space-y-6 text-slate-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Explainable AI (XAI) Factor Analysis</h3>
                <p className="text-xs text-slate-400 font-mono">Mathematical Attribution Breakdown of Panic Risk Score</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Score Summary */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400">CALCULATED PRS SCORE</span>
              <div className="text-2xl font-bold font-mono text-white mt-0.5">{prs.toFixed(1)} / 100</div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400">DOMINANT FACTOR</span>
              <div className="text-sm font-semibold text-indigo-400 mt-1 flex items-center space-x-1">
                <span>{dominantFactor}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Factor Contribution Progress Bars */}
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
            <span className="text-xs font-mono uppercase text-slate-400">WEIGHTED METRIC ATTRIBUTION MATRIX</span>

            {Object.entries(xaiBreakdown).map(([factorName, contribution]) => {
              const percentage = Math.min(100, Math.round((contribution / totalWeightedSum) * 100));
              const isDominant = factorName === dominantFactor;

              return (
                <div key={factorName} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className={isDominant ? 'text-indigo-300 font-bold' : 'text-slate-300'}>
                      {factorName} {isDominant && '(Dominant)'}
                    </span>
                    <span className="font-mono text-slate-400">{contribution.toFixed(1)} pts ({percentage}%)</span>
                  </div>

                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isDominant
                          ? 'bg-gradient-to-r from-indigo-500 to-red-500'
                          : 'bg-indigo-600/70'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Formula Info */}
          <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200/80 flex items-start space-x-2">
            <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <p>
              PRS is computed via non-linear activation mapping across 10 spatial-kinetic features. High direction entropy (H_dir) and optical flow spikes trigger early warning flags before crowd density reaches critical thresholds.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
