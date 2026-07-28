import React from 'react';
import { Shield, Users, UserCheck, Key, Lock } from 'lucide-react';
import { UserRole } from '../types';

export const UserManagement: React.FC = () => {
  const users = [
    { id: '1', name: 'Commander Alex Vance', email: 'admin@sentry.ai', role: 'Super Admin' as UserRole, status: 'ACTIVE' },
    { id: '2', name: 'Operator Sarah Connor', email: 'sarah@sentry.ai', role: 'Operator' as UserRole, status: 'ACTIVE' },
    { id: '3', name: 'Officer Marcus Wright', email: 'marcus@sentry.ai', role: 'Security Officer' as UserRole, status: 'ACTIVE' }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between glass-panel p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white">USER & RBAC ACCESS CONTROL</h2>
          <p className="text-xs text-slate-400 font-mono">Role-Based Permission Matrix (Super Admin, Admin, Operator, Security Officer, Guest)</p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400">
              <th className="p-4">USER NAME</th>
              <th className="p-4">EMAIL ADDRESS</th>
              <th className="p-4">ROLE ASSIGNED</th>
              <th className="p-4">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-bold text-white flex items-center space-x-2">
                  <UserCheck className="w-4 h-4 text-indigo-400" />
                  <span>{u.name}</span>
                </td>
                <td className="p-4 font-mono text-slate-300">{u.email}</td>
                <td className="p-4 font-mono font-bold text-indigo-300">{u.role}</td>
                <td className="p-4 font-mono text-emerald-400 font-bold">{u.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
