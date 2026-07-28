import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditLog extends Document {
  userEmail: string;
  userRole: string;
  action: string;
  targetResource: string;
  ipAddress: string;
  details: string;
  createdAt: Date;
}

const AuditLogSchema: Schema = new Schema(
  {
    userEmail: { type: String, required: true },
    userRole: { type: String, required: true },
    action: { type: String, required: true },
    targetResource: { type: String, required: true },
    ipAddress: { type: String, default: '127.0.0.1' },
    details: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
