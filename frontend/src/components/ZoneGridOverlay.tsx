import React from 'react';
import { Zone } from '../types';

interface ZoneGridOverlayProps {
  zones: Zone[];
  activeZoneId?: string;
  onZoneClick?: (zone: Zone) => void;
}

export const ZoneGridOverlay: React.FC<ZoneGridOverlayProps> = ({
  zones,
  activeZoneId,
  onZoneClick
}) => {
  if (!zones || zones.length === 0) return null;

  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-1 absolute inset-0 pointer-events-none p-1">
      {zones.map((zone) => {
        const isCritical = zone.risk_level === 'HIGH' || zone.risk_level === 'CRITICAL';
        const isSelected = activeZoneId === zone.zone_id;

        return (
          <div
            key={zone.zone_id}
            onClick={() => onZoneClick && onZoneClick(zone)}
            className={`pointer-events-auto cursor-pointer rounded-lg border transition-all duration-300 p-2 flex flex-col justify-between relative overflow-hidden ${
              isCritical
                ? 'border-red-500/80 bg-red-950/20 critical-alarm-pulse'
                : isSelected
                ? 'border-indigo-400 bg-indigo-500/20'
                : 'border-slate-700/40 bg-slate-900/10 hover:border-slate-500/60 hover:bg-slate-900/30'
            }`}
          >
            {/* Top Zone ID & Status */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900/90 text-slate-200 border border-slate-800">
                {zone.zone_id}
              </span>
              <span
                className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded"
                style={{ backgroundColor: `${zone.level_color}30`, color: zone.level_color }}
              >
                {zone.risk_level}
              </span>
            </div>

            {/* Bottom Zone Metrics */}
            <div className="flex items-end justify-between mt-auto">
              <div>
                <span className="text-[9px] font-mono text-slate-400 block">PPL: {zone.person_count}</span>
                <span className="text-[9px] font-mono text-slate-400 block">SPD: {zone.avg_speed} px/f</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold" style={{ color: zone.level_color }}>
                  PRS {zone.prs.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
