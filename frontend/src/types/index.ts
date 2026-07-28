export type UserRole = 'Super Admin' | 'Admin' | 'Operator' | 'Security Officer' | 'Guest Viewer';

export interface User {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
}

export interface Camera {
  cameraId: string;
  name: string;
  location: string;
  rtspUrl: string;
  resolution: string;
  fps: number;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  gridRows: number;
  gridCols: number;
  criticalPrsThreshold: number;
  maxCapacity: number;
  isSimulated: boolean;
}

export interface Zone {
  zone_id: string;
  row: number;
  col: number;
  bounds: { x: number; y: number; w: number; h: number };
  person_count: number;
  density_ratio: number;
  avg_speed: number;
  prs: number;
  risk_level: 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  level_color: string;
  dominant_factor: string;
}

export interface LSTMForecast {
  t_plus_10s: number;
  t_plus_20s: number;
  t_plus_30s: number;
  trend: 'RAPIDLY_ESCALATING' | 'ESCALATING' | 'STABLE' | 'DE-ESCALATING';
  confidence: number;
}

export interface TelemetryData {
  camera_id: string;
  timestamp: number;
  frame_b64: string;
  person_count: number;
  prs: number;
  risk_level: 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  level_color: string;
  dominant_factor: string;
  metrics: {
    person_count: number;
    density_ratio: number;
    avg_speed: number;
    avg_accel: number;
    direction_entropy: number;
    optical_flow_mag: number;
  };
  xai_breakdown: Record<string, number>;
  predictions: LSTMForecast;
  zones: Zone[];
  alert: {
    active: boolean;
    level: string;
    reason: string;
    suggested_action: string;
  };
}

export interface Alert {
  alertId: string;
  cameraId: string;
  cameraName: string;
  prs: number;
  riskLevel: 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  dominantFactor: string;
  zoneId?: string;
  reason: string;
  suggestedAction: string;
  isAcknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  xaiBreakdown?: Record<string, number>;
  createdAt: string;
}
