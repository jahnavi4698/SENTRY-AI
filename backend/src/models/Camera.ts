import mongoose, { Schema, Document } from 'mongoose';

export interface ICamera extends Document {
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
  createdAt: Date;
  updatedAt: Date;
}

const CameraSchema: Schema = new Schema(
  {
    cameraId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    location: { type: String, required: true },
    rtspUrl: { type: String, default: 'rtsp://simulator/live' },
    resolution: { type: String, default: '1920x1080' },
    fps: { type: Number, default: 30 },
    status: { type: String, enum: ['ONLINE', 'OFFLINE', 'DEGRADED'], default: 'ONLINE' },
    gridRows: { type: Number, default: 3 },
    gridCols: { type: Number, default: 3 },
    criticalPrsThreshold: { type: Number, default: 60.0 },
    maxCapacity: { type: Number, default: 45 },
    isSimulated: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model<ICamera>('Camera', CameraSchema);
