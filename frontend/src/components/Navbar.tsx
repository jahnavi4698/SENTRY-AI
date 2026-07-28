import React, { useState } from 'react';
import { Shield, AlertTriangle, Bell, User, LogOut, Radio, Volume2, ShieldAlert } from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  userRole: UserRole;
  userName: string;
  onRoleChange: (role: UserRole) => void;
  onLogout: () => void;
  onEmergencyTrigger: () => void;
  activePrs: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  userRole,
  userName,
  onRoleChange,
  onLogout,
  onEmergencyTrigger,
  activePrs
}) => {
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const getPrsBadgeColor = (prs: number) => {
    if (prs <= 20) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    if (prs <= 40) return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
    if (prs <= 60) return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    if (prs <= 80) return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
    return 'bg-red-500/20 text-red-400 border-red-500/50 critical-alarm-pulse';
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0D131F]/90 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Brand & Live Indicator */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 shadow-lg shadow-indigo-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              SENTRY <span className="text-indigo-400 font-mono">AI</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">
              Intelligent Crowd & Early Panic Warning System
            </p>
          </div>
        </div>

        <div className="h-6 w-px bg-slate-800 hidden md:block"></div>

        {/* Live Stream Telemetry Badge */}
        <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-mono text-slate-300">LIVE FEED Active</span>
        </div>
      </div>

      {/* Center Dynamic Risk Status */}
      <div className="hidden lg:flex items-center space-x-3">
        <div className={`px-4 py-1.5 rounded-full border text-xs font-semibold flex items-center space-x-2 ${getPrsBadgeColor(activePrs)}`}>
          <Radio className="w-3.5 h-3.5 animate-spin" />
          <span>PRS: {activePrs.toFixed(1)} / 100</span>
        </div>
      </div>

      {/* Action Controls & Role Switcher */}
      <div className="flex items-center space-x-4">
        {/* Emergency Manual Trigger Button */}
        <button
          onClick={onEmergencyTrigger}
          className="px-3.5 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-red-600/30 transition-all active:scale-95"
        >
          <ShieldAlert className="w-4 h-4 animate-bounce" />
          <span className="hidden sm:inline">EMERGENCY ALARM</span>
        </button>

        {/* Role Selector */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors"
          >
            <User className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">{userRole}</span>
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-2 z-50">
              <div className="px-3 py-1 text-[10px] uppercase font-mono text-slate-500 tracking-wider">
                Switch Role (RBAC Demo)
              </div>
              {(['Super Admin', 'Admin', 'Operator', 'Security Officer', 'Guest Viewer'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    onRoleChange(r);
                    setShowRoleMenu(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-indigo-600/20 hover:text-indigo-300 transition-colors ${
                    userRole === r ? 'text-indigo-400 font-semibold bg-indigo-500/10' : 'text-slate-300'
                  }`}
                >
                  <span>{r}</span>
                  {userRole === r && <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="p-2 rounded-lg bg-slate-800/40 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
