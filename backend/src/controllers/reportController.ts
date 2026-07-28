import { Request, Response } from 'express';
import { ReportGeneratorService } from '../services/reportGenerator';
import Incident from '../models/Incident';

const reportService = new ReportGeneratorService();

export const generatePdfIncidentReport = async (req: Request, res: Response) => {
  try {
    const { incidentId, title, cameraName, peakPrs, riskLevel, summary, zone, status } = req.body;

    const incidentData = {
      incidentId: incidentId || `INC-${Date.now().toString().slice(-4)}`,
      title: title || 'Stampede Risk Warning Escalation',
      cameraName: cameraName || 'Main Gate Entrance Corridor',
      peakPrs: peakPrs || 84.5,
      riskLevel: riskLevel || 'CRITICAL',
      summary: summary || 'Abnormal direction entropy spike (0.87) combined with optical flow velocity surge (12.4 px/s). Potential crowd crushing bottleneck identified near Turnstile Row B.',
      zone: zone || 'Z-2B',
      status: status || 'INVESTIGATING',
      createdAt: new Date()
    };

    const pdfUrl = await reportService.generatePDFReport(incidentData);

    res.json({
      message: 'PDF Forensic Incident Report generated successfully',
      pdfUrl,
      incident: incidentData
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate PDF report' });
  }
};

export const exportCsvIncidentsReport = async (req: Request, res: Response) => {
  try {
    const sampleIncidents = [
      {
        incidentId: 'INC-1091',
        title: 'Chaotic Direction Disorder',
        cameraName: 'Main Gate Entrance Corridor',
        peakPrs: 84.5,
        riskLevel: 'CRITICAL',
        summary: 'Sudden crowd dispersal in opposing vectors.',
        zone: 'Z-2B',
        status: 'DISPATCHED',
        createdAt: new Date()
      },
      {
        incidentId: 'INC-1092',
        title: 'High Congestion Surge',
        cameraName: 'Central Turnstile Bottleneck',
        peakPrs: 68.2,
        riskLevel: 'HIGH',
        summary: 'Turnstile gate congestion ratio over 90%.',
        zone: 'Z-1C',
        status: 'RESOLVED',
        createdAt: new Date(Date.now() - 3600000)
      }
    ];

    const csvUrl = await reportService.generateCSVExport(sampleIncidents);

    res.json({
      message: 'CSV Incident Export generated successfully',
      csvUrl
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to export CSV' });
  }
};
