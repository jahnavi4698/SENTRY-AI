import React, { useState } from 'react';
import { Shield, Lock, Mail, ChevronRight, UserCheck } from 'lucide-react';
import { UserRole } from '../types';

interface LoginProps {
  onLoginSuccess: (token: string, user: { name: string; email: string; role: UserRole }) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('admin@sentry.ai');
  const [password, setPassword] = useState('admin123');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Super Admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Demo authentication simulation
      setTimeout(() => {
        onLoginSuccess('demo-jwt-token-sentry-2026', {
          name: 'Commander Alex Vance',
          email,
          role: selectedRole
        });
      }, 600);
    } catch (err: any) {
      setError('Invalid login credentials');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Animated Grid Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:24px_24px] opacity-30"></div>

      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
        {/* Header Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 mb-2">
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">SENTRY AI</h2>
          <p className="text-xs text-slate-400 font-mono">Autonomous Crowd Surveillance & Panic Warning</p>
        </div>

        {/* Demo Quick Selector */}
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1.5">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">DEMO ACCELERATOR LOGIN</span>
          <div className="flex items-center justify-between text-slate-300">
            <span>Email: <code className="text-indigo-300">admin@sentry.ai</code></span>
            <span>Pass: <code className="text-indigo-300">admin123</code></span>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300 uppercase">Operator Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="operator@sentry.ai"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300 uppercase">Security Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300 uppercase">Select Role (RBAC Matrix)</label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
              >
                <option value="Super Admin">Super Admin (Full Platform Access)</option>
                <option value="Admin">Admin (Camera & Settings Management)</option>
                <option value="Operator">Operator (Live Surveillance & Alerts)</option>
                <option value="Security Officer">Security Officer (Evacuation Dispatch)</option>
                <option value="Guest Viewer">Guest Viewer (Read-only Feeds)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition-all active:scale-98"
          >
            <span>{loading ? 'AUTHENTICATING ENCRYPTED SESSION...' : 'ACCESS SECURITY CENTER'}</span>
            {!loading && <ChevronRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="text-center text-[10px] font-mono text-slate-500">
          PROTECTED BY AES-256 ENCRYPTION & REAL-TIME AI TELEMETRY
        </div>
      </div>
    </div>
  );
};
