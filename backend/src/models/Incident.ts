import mongoose, { Schema, Document } from 'mongoose';

export interface IIncident extends Document {
  incidentId: string;
  title: string;
  cameraId: string;
  cameraName: string;
  peakPrs: number;
  riskLevel: string;
  summary: string;
  zone: string;
  status: 'INVESTIGATING' | 'DISPATCHED' | 'RESOLVED' | 'FALSE_ALARM';
  pdfReportPath?: string;
  csvReportPath?: string;
  createdAt: Date;
}

const IncidentSchema: Schema = new Schema(
  {
    incidentId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    cameraId: { type: String, required: true },
    cameraName: { type: String, required: true },
    peakPrs: { type: Number, required: true },
    riskLevel: { type: String, required: true },
    summary: { type: String, required: true },
    zone: { type: String, default: 'Z-1A' },
    status: { type: String, enum: ['INVESTIGATING', 'DISPATCHED', 'RESOLVED', 'FALSE_ALARM'], default: 'INVESTIGATING' },
    pdfReportPath: { type: String },
    csvReportPath: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model<IIncident>('Incident', IncidentSchema);
