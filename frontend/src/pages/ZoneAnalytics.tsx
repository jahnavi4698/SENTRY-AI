import React from 'react';
import { TelemetryData } from '../types';
import { Grid, Layers, Flame, Compass, Activity } from 'lucide-react';

interface ZoneAnalyticsProps {
  telemetry: TelemetryData | null;
}

export const ZoneAnalytics: React.FC<ZoneAnalyticsProps> = ({ telemetry }) => {
  const zones = telemetry?.zones ?? [];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between glass-panel p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white">INTELLIGENT ZONE MAP ANALYTICS</h2>
          <p className="text-xs text-slate-400 font-mono">Spatial Bottleneck Partitioning & Kinetic Turbulence Mapping</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: 3x3 Grid Map Breakdown */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center space-x-2">
            <Grid className="w-4 h-4 text-indigo-400" />
            <span>3x3 SPATIAL ZONE DIVISION (MAIN GATE CONCOURSE)</span>
          </h3>

          <div className="grid grid-cols-3 grid-rows-3 gap-4 aspect-video">
            {zones.map((zone) => (
              <div
                key={zone.zone_id}
                className="rounded-xl border p-4 flex flex-col justify-between transition-all hover:scale-102"
                style={{
                  borderColor: `${zone.level_color}60`,
                  backgroundColor: `${zone.level_color}10`
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">{zone.zone_id}</span>
                  <span
                    className="text-[10px] font-bold uppercase px-2 py-0.5 rounded"
                    style={{ backgroundColor: `${zone.level_color}30`, color: zone.level_color }}
                  >
                    {zone.risk_level}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">PRS Score</span>
                    <span className="font-mono font-bold text-white">{zone.prs.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">People Count</span>
                    <span className="font-mono text-slate-200">{zone.person_count}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Avg Speed</span>
                    <span className="font-mono text-slate-200">{zone.avg_speed} px/f</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-slate-400 truncate">
                  Dominant: {zone.dominant_factor}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Zone Insights */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            BOTTLENECK HEATMAP SUMMARY
          </h3>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">HIGHEST CONGESTION ZONE</span>
              <span className="text-sm font-bold text-red-400">Z-2B (Center Turnstiles)</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">DIRECTION DISORDER INDEX</span>
              <span className="text-sm font-bold text-amber-400">High Entropy (0.78)</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">PRIMARY EVACUATION ROUTE</span>
              <span className="text-sm font-bold text-emerald-400">Perimeter Gate 3 & West Corridor</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
