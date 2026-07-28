import mongoose, { Schema, Document } from 'mongoose';

export interface IAlert extends Document {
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
  acknowledgedAt?: Date;
  xaiBreakdown: Record<string, number>;
  createdAt: Date;
}

const AlertSchema: Schema = new Schema(
  {
    alertId: { type: String, required: true, unique: true },
    cameraId: { type: String, required: true },
    cameraName: { type: String, required: true },
    prs: { type: Number, required: true },
    riskLevel: { type: String, enum: ['SAFE', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], required: true },
    dominantFactor: { type: String, required: true },
    zoneId: { type: String, default: 'Z-1A' },
    reason: { type: String, required: true },
    suggestedAction: { type: String, required: true },
    isAcknowledged: { type: Boolean, default: false },
    acknowledgedBy: { type: String },
    acknowledgedAt: { type: Date },
    xaiBreakdown: { type: Object, default: {} }
  },
  { timestamps: true }
);

export default mongoose.model<IAlert>('Alert', AlertSchema);
