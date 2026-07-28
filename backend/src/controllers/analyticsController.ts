import { Request, Response } from 'express';

export const getDashboardAnalytics = async (req: Request, res: Response) => {
  try {
    const analytics = {
      systemStatus: 'OPERATIONAL',
      totalActiveCameras: 4,
      onlineCameras: 4,
      totalMonitoredAreaSqMeters: 4500,
      activeCrowdCount: 142,
      averagePrs: 34.2,
      highestRiskZone: 'Z-2B (Central Bottleneck)',
      todaysIncidentsCount: 3,
      acknowledgedIncidents: 2,
      riskDistribution: [
        { level: 'SAFE (0-20)', count: 45, color: '#10B981' },
        { level: 'LOW (21-40)', count: 32, color: '#3B82F6' },
        { level: 'MEDIUM (41-60)', count: 14, color: '#F59E0B' },
        { level: 'HIGH (61-80)', count: 6, color: '#F97316' },
        { level: 'CRITICAL (81-100)', count: 3, color: '#EF4444' }
      ],
      hourlyCrowdTrend: [
        { hour: '08:00', prs: 18, people: 45 },
        { hour: '10:00', prs: 26, people: 82 },
        { hour: '12:00', prs: 58, people: 165 },
        { hour: '14:00', prs: 42, people: 110 },
        { hour: '16:00', prs: 76, people: 195 },
        { hour: '18:00', prs: 64, people: 150 },
        { hour: '20:00', prs: 30, people: 70 }
      ],
      dominantFactorDistribution: [
        { factor: 'Direction Entropy', percentage: 35 },
        { factor: 'Optical Flow Spike', percentage: 25 },
        { factor: 'Crowd Density', percentage: 20 },
        { factor: 'Acceleration Spikes', percentage: 12 },
        { factor: 'Congestion Level', percentage: 8 }
      ]
    };

    res.json(analytics);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve analytics' });
  }
};
