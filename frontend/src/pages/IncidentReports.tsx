import React from 'react';
import { FileText, Download, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export const IncidentReports: React.FC = () => {
  const incidents = [
    {
      id: 'INC-1091',
      title: 'Chaotic Direction Disorder & Velocity Surge',
      camera: 'Main Gate Entrance Corridor',
      zone: 'Z-2B',
      peakPrs: 84.5,
      status: 'INVESTIGATING',
      timestamp: new Date().toLocaleString()
    },
    {
      id: 'INC-1092',
      title: 'High Bottleneck Density Surge',
      camera: 'Central Turnstile Bottleneck',
      zone: 'Z-1C',
      peakPrs: 68.2,
      status: 'RESOLVED',
      timestamp: new Date(Date.now() - 3600000).toLocaleString()
    }
  ];

  const handleDownloadPdf = async (inc: any) => {
    try {
      const res = await api.post('/reports/pdf', {
        incidentId: inc.id,
        title: inc.title,
        cameraName: inc.camera,
        peakPrs: inc.peakPrs,
        riskLevel: 'CRITICAL',
        summary: 'Optical flow velocity surge (12.4 px/s) combined with high direction entropy.',
        zone: inc.zone,
        status: inc.status
      });

      if (res.data.pdfUrl) {
        window.open(`http://localhost:5000${res.data.pdfUrl}`, '_blank');
      }
    } catch (e) {
      alert('Generating PDF Report... (Backend mock response ready)');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.post('/reports/csv', {});
      if (res.data.csvUrl) {
        window.open(`http://localhost:5000${res.data.csvUrl}`, '_blank');
      }
    } catch (e) {
      alert('Exporting CSV Records... (Backend mock ready)');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white">FORENSIC INCIDENT REPORTS & AUDIT LOGS</h2>
          <p className="text-xs text-slate-400 font-mono">Export Formal Defense & Security Incident Documentation (PDF / CSV)</p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs flex items-center space-x-2 shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span>EXPORT CSV LOGS</span>
        </button>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400">
              <th className="p-4">INCIDENT ID</th>
              <th className="p-4">TITLE & SUMMARY</th>
              <th className="p-4">CAMERA & ZONE</th>
              <th className="p-4">PEAK PRS</th>
              <th className="p-4">STATUS</th>
              <th className="p-4 text-right">GENERATE REPORT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {incidents.map((inc) => (
              <tr key={inc.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-mono font-bold text-indigo-400">{inc.id}</td>
                <td className="p-4 font-semibold text-white">{inc.title}</td>
                <td className="p-4 font-mono text-slate-300">{inc.camera} [{inc.zone}]</td>
                <td className="p-4 font-mono font-bold text-red-400">{inc.peakPrs}</td>
                <td className="p-4">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    {inc.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleDownloadPdf(inc)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center space-x-1.5 ml-auto"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
