import { Request, Response } from 'express';
import Alert from '../models/Alert';
import Incident from '../models/Incident';

const MOCK_ALERTS = [
  {
    alertId: 'ALT-9901',
    cameraId: 'CAM-101',
    cameraName: 'Main Gate Entrance Corridor',
    prs: 84.5,
    riskLevel: 'CRITICAL',
    dominantFactor: 'Direction Entropy',
    zoneId: 'Z-2B',
    reason: 'Rapid speed burst and multi-directional chaotic vector disorder detected near central turnstiles.',
    suggestedAction: 'Deploy security unit 4 to redirect human flow into auxiliary gate 3 immediately.',
    isAcknowledged: false,
    xaiBreakdown: {
      'Direction Entropy': 28.5,
      'Optical Flow Intensity': 22.0,
      'Crowd Density': 18.0,
      'Acceleration Spikes': 16.0
    },
    createdAt: new Date()
  },
  {
    alertId: 'ALT-9902',
    cameraId: 'CAM-102',
    cameraName: 'Central Turnstile Bottleneck',
    prs: 68.2,
    riskLevel: 'HIGH',
    dominantFactor: 'Congestion Bottleneck',
    zoneId: 'Z-1C',
    reason: 'Capacity ratio exceeded 92% with sharp speed drop.',
    suggestedAction: 'Open overflow barrier gates at Concourse West.',
    isAcknowledged: true,
    acknowledgedBy: 'Commander Vance',
    acknowledgedAt: new Date(Date.now() - 600000),
    xaiBreakdown: {
      'Congestion Bottleneck': 32.0,
      'Crowd Density': 24.5,
      'Temporal Trend': 11.7
    },
    createdAt: new Date(Date.now() - 600000)
  }
];

export const getAlerts = async (req: Request, res: Response) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 }).limit(50).lean();
    if (alerts.length === 0) {
      return res.json(MOCK_ALERTS);
    }
    res.json(alerts);
  } catch (err: any) {
    res.json(MOCK_ALERTS);
  }
};

export const acknowledgeAlert = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userEmail = (req as any).user?.email || 'operator@sentry.ai';

    const updated = await Alert.findOneAndUpdate(
      { alertId: id },
      { isAcknowledged: true, acknowledgedBy: userEmail, acknowledgedAt: new Date() },
      { new: true }
    );

    res.json({ message: `Alert ${id} acknowledged successfully`, alert: updated || { alertId: id, isAcknowledged: true } });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to acknowledge alert' });
  }
};

export const triggerManualEmergency = async (req: Request, res: Response) => {
  try {
    const { cameraId, cameraName, reason } = req.body;
    const alertId = `ALT-EMG-${Date.now().toString().slice(-4)}`;

    const emergencyAlert = new Alert({
      alertId,
      cameraId: cameraId || 'CAM-101',
      cameraName: cameraName || 'Main Gate Entrance Corridor',
      prs: 95.0,
      riskLevel: 'CRITICAL',
      dominantFactor: 'MANUAL_EMERGENCY_DISPATCH',
      zoneId: 'ALL_ZONES',
      reason: reason || 'Manual evacuation protocol triggered by command center operator.',
      suggestedAction: 'Activate public siren, open all emergency perimeter doors, broadcast audio exit route commands.',
      isAcknowledged: false,
      xaiBreakdown: { 'Manual Override': 100.0 }
    });

    await emergencyAlert.save();
    res.status(201).json({ message: 'Manual emergency alarm broadcasted', alert: emergencyAlert });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to trigger emergency alarm' });
  }
};
