import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Video, Grid, AlertTriangle, Camera, FileText, Settings, Users } from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  userRole: UserRole;
  activeAlertCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ userRole, activeAlertCount }) => {
  const menuItems = [
    { name: 'Executive Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Live Surveillance', path: '/live', icon: Video },
    { name: 'Zone Intelligence', path: '/zones', icon: Grid },
    { name: 'Alert Center', path: '/alerts', icon: AlertTriangle, badge: activeAlertCount },
    { name: 'Camera Manager', path: '/cameras', icon: Camera },
    { name: 'Forensic Reports', path: '/reports', icon: FileText },
    { name: 'User Management', path: '/users', icon: Users, roles: ['Super Admin', 'Admin'] },
    { name: 'System Settings', path: '/settings', icon: Settings, roles: ['Super Admin', 'Admin'] }
  ];

  return (
    <aside className="w-64 bg-[#0D131F]/90 border-r border-slate-800 flex flex-col justify-between py-4 min-h-[calc(100vh-4rem)]">
      <div className="space-y-6 px-3">
        <div className="px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
          Surveillance Operations
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            if (item.roles && !item.roles.includes(userRole)) return null;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600/30 to-indigo-500/10 text-indigo-300 border border-indigo-500/30 shadow-md shadow-indigo-500/10 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`
                }
              >
                <div className="flex items-center space-x-3">
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </div>

                {item.badge && item.badge > 0 ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-500 text-white animate-pulse">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Organization Tag */}
      <div className="px-6 py-3 border-t border-slate-800/60 text-xs text-slate-500 flex flex-col space-y-1">
        <span className="text-[10px] font-mono uppercase text-slate-400">ORGANIZATION</span>
        <span className="text-slate-300 font-medium truncate">Central Command HQ</span>
      </div>
    </aside>
  );
};
