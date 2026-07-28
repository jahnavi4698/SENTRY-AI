import React from 'react';
import { motion } from 'framer-motion';

interface PRSGaugeProps {
  score: number;
  riskLevel: string;
  levelColor: string;
  dominantFactor: string;
  size?: number;
}

export const PRSGauge: React.FC<PRSGaugeProps> = ({
  score,
  riskLevel,
  levelColor,
  dominantFactor,
  size = 200
}) => {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center relative">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Track Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1E293B"
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Dynamic Animated Value Circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={levelColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          strokeLinecap="round"
        />
      </svg>

      {/* Center Score Counter Overlay */}
      <div className="absolute flex flex-col items-center justify-center text-center">
        <motion.span
          key={score}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-4xl font-extrabold font-mono tracking-tight text-white"
        >
          {score.toFixed(1)}
        </motion.span>

        <span
          className="text-xs font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full mt-1 border"
          style={{
            borderColor: `${levelColor}40`,
            backgroundColor: `${levelColor}15`,
            color: levelColor
          }}
        >
          {riskLevel}
        </span>
      </div>

      <div className="mt-3 text-center">
        <div className="text-[10px] uppercase font-mono text-slate-400">DOMINANT FACTOR</div>
        <div className="text-xs font-semibold text-slate-200 truncate max-w-[180px]">
          {dominantFactor || 'Normal Dynamics'}
        </div>
      </div>
    </div>
  );
};
