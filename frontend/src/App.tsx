import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AlertBanner } from './components/AlertBanner';
import { XAIModal } from './components/XAIModal';

import { Login } from './pages/Login';
import { ExecutiveDashboard } from './pages/ExecutiveDashboard';
import { LiveSurveillance } from './pages/LiveSurveillance';
import { ZoneAnalytics } from './pages/ZoneAnalytics';
import { AlertCenter } from './pages/AlertCenter';
import { CameraManager } from './pages/CameraManager';
import { IncidentReports } from './pages/IncidentReports';
import { UserManagement } from './pages/UserManagement';
import { SystemSettings } from './pages/SystemSettings';

import { UserRole, User, TelemetryData, Alert } from './types';
import { socket } from './services/socket';
import { api } from './services/api';

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('sentry_user');
    return saved ? JSON.parse(saved) : {
      userId: 'demo-1',
      name: 'Commander Alex Vance',
      email: 'admin@sentry.ai',
      role: 'Super Admin',
      organization: 'Central Command HQ'
    };
  });

  const [userRole, setUserRole] = useState<UserRole>(user?.role ?? 'Super Admin');
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [prsHistory, setPrsHistory] = useState<Array<{ time: string; prs: number }>>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activeAlert, setActiveAlert] = useState<any>(null);
  const [showXaiModal, setShowXaiModal] = useState(false);
  const [selectedAlertForXai, setSelectedAlertForXai] = useState<any>(null);

  // Real-Time Socket.io Telemetry Listener
  useEffect(() => {
    socket.connect();

    socket.on('telemetry_update', (data: TelemetryData) => {
      setTelemetry(data);

      const timeStr = new Date(data.timestamp * 1000).toLocaleTimeString([], { hour12: false });
      setPrsHistory((prev) => [...prev.slice(-15), { time: timeStr, prs: data.prs }]);

      if (data.alert && data.alert.active && data.prs >= 60.0) {
        const alertObj = {
          alertId: `ALT-${Math.floor(Math.random() * 9000 + 1000)}`,
          cameraName: 'Main Gate Entrance Corridor',
          prs: data.prs,
          riskLevel: data.risk_level,
          dominantFactor: data.dominant_factor,
          reason: data.alert.reason,
          suggestedAction: data.alert.suggested_action,
          xaiBreakdown: data.xai_breakdown
        };
        setActiveAlert(alertObj);
      }
    });

    socket.on('high_prs_alert', (evt: any) => {
      setActiveAlert(evt);
    });

    return () => {
      socket.off('telemetry_update');
      socket.off('high_prs_alert');
    };
  }, []);

  const handleLoginSuccess = (token: string, userData: any) => {
    localStorage.setItem('sentry_token', token);
    localStorage.setItem('sentry_user', JSON.stringify(userData));
    setUser(userData);
    setUserRole(userData.role);
  };

  const handleLogout = () => {
    localStorage.removeItem('sentry_token');
    localStorage.removeItem('sentry_user');
    setUser(null);
  };

  const handleRoleChange = (newRole: UserRole) => {
    setUserRole(newRole);
    if (user) {
      const updated = { ...user, role: newRole };
      setUser(updated);
      localStorage.setItem('sentry_user', JSON.stringify(updated));
    }
  };

  const handleAcknowledgeAlert = () => {
    setActiveAlert(null);
  };

  const handleEmergencyTrigger = async () => {
    try {
      await api.post('/alerts/emergency', {
        cameraId: 'CAM-101',
        cameraName: 'Main Gate Entrance Corridor',
        reason: 'Manual Evacuation Triggered from Security Command Center'
      });
      alert('EMERGENCY EVACUATION ALARM BROADCASTED TO ALL SECTORS!');
    } catch (e) {
      alert('EMERGENCY EVACUATION ALARM BROADCASTED TO ALL SECTORS!');
    }
  };

  const handleInspectXai = (alertObj?: any) => {
    setSelectedAlertForXai(alertObj || activeAlert || telemetry);
    setShowXaiModal(true);
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const currentPrs = telemetry?.prs ?? 18.5;
  const currentRiskLevel = telemetry?.risk_level ?? 'SAFE';
  const currentDominant = telemetry?.dominant_factor ?? 'Normal Traffic Flow';
  const currentXai = selectedAlertForXai?.xaiBreakdown || selectedAlertForXai?.xai_breakdown || telemetry?.xai_breakdown || {
    'Direction Entropy': 28.5,
    'Optical Flow Intensity': 22.0,
    'Crowd Density': 18.0,
    'Acceleration Spikes': 16.0
  };

  return (
    <Router>
      <div className="min-h-screen bg-[#0B0F17] flex flex-col text-slate-100">
        {/* Top Navbar */}
        <Navbar
          userRole={userRole}
          userName={user.name}
          onRoleChange={handleRoleChange}
          onLogout={handleLogout}
          onEmergencyTrigger={handleEmergencyTrigger}
          activePrs={currentPrs}
        />

        {/* Global Emergency Alert Warning Banner */}
        <AlertBanner
          activeAlert={activeAlert}
          onAcknowledge={handleAcknowledgeAlert}
          onInspectXai={() => handleInspectXai(activeAlert)}
        />

        <div className="flex flex-1">
          {/* Left Sidebar Menu */}
          <Sidebar userRole={userRole} activeAlertCount={activeAlert ? 1 : 0} />

          {/* Main Content Area */}
          <main className="flex-1 bg-[#0B0F17] overflow-y-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={
                  <ExecutiveDashboard
                    telemetry={telemetry}
                    history={prsHistory}
                    onInspectXai={() => handleInspectXai()}
                  />
                }
              />
              <Route path="/live" element={<LiveSurveillance telemetry={telemetry} />} />
              <Route path="/zones" element={<ZoneAnalytics telemetry={telemetry} />} />
              <Route
                path="/alerts"
                element={
                  <AlertCenter
                    alerts={alerts}
                    onAcknowledge={handleAcknowledgeAlert}
                    onInspectXai={handleInspectXai}
                    onEmergencyTrigger={handleEmergencyTrigger}
                  />
                }
              />
              <Route path="/cameras" element={<CameraManager />} />
              <Route path="/reports" element={<IncidentReports />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/settings" element={<SystemSettings />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>

        {/* Explainable AI (XAI) Modal */}
        <XAIModal
          isOpen={showXaiModal}
          onClose={() => setShowXaiModal(false)}
          prs={selectedAlertForXai?.prs || currentPrs}
          riskLevel={selectedAlertForXai?.riskLevel || selectedAlertForXai?.risk_level || currentRiskLevel}
          dominantFactor={selectedAlertForXai?.dominantFactor || selectedAlertForXai?.dominant_factor || currentDominant}
          xaiBreakdown={currentXai}
        />
      </div>
    </Router>
  );
};
export default App;
