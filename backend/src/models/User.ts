import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'Super Admin' | 'Admin' | 'Operator' | 'Security Officer' | 'Guest Viewer';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  organization: string;
  isActive: boolean;
  otpCode?: string;
  otpExpires?: Date;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['Super Admin', 'Admin', 'Operator', 'Security Officer', 'Guest Viewer'],
      default: 'Operator'
    },
    organization: { type: String, default: 'Central Surveillance Command' },
    isActive: { type: Boolean, default: true },
    otpCode: { type: String },
    otpExpires: { type: Date },
    refreshToken: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
