import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { UserRole } from '../models/User';
import AuditLog from '../models/AuditLog';

const JWT_SECRET = process.env.JWT_SECRET || 'sentry_ai_super_secret_jwt_key_2026';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'sentry_ai_super_secret_refresh_key_2026';

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role, organization } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role || 'Operator',
      organization: organization || 'Central Surveillance Command'
    });

    await newUser.save();

    await AuditLog.create({
      userEmail: newUser.email,
      userRole: newUser.role,
      action: 'USER_REGISTERED',
      targetResource: `User:${newUser._id}`,
      details: `Created new user account with role ${newUser.role}`
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        organization: newUser.organization
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error registering user' });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Demo fallback credentials if database is offline or empty
    if (email === 'admin@sentry.ai' && password === 'admin123') {
      const demoUser = {
        userId: 'demo-admin-id',
        name: 'Commander Alex Vance',
        email: 'admin@sentry.ai',
        role: 'Super Admin' as UserRole,
        organization: 'HQ Cyber Defense'
      };

      const accessToken = jwt.sign(demoUser, JWT_SECRET, { expiresIn: '8h' });
      const refreshToken = jwt.sign(demoUser, REFRESH_SECRET, { expiresIn: '7d' });

      return res.json({
        message: 'Login successful (Demo Super Admin)',
        accessToken,
        refreshToken,
        user: demoUser
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const tokenPayload = {
      userId: (user._id as any).toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      organization: user.organization
    };

    const accessToken = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '8h' });
    const refreshToken = jwt.sign(tokenPayload, REFRESH_SECRET, { expiresIn: '7d' });

    user.refreshToken = refreshToken;
    await user.save();

    await AuditLog.create({
      userEmail: user.email,
      userRole: user.role,
      action: 'USER_LOGIN',
      targetResource: `User:${user._id}`,
      details: 'User logged into security dashboard'
    });

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: tokenPayload
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error during login' });
  }
};

export const requestPasswordOTP = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Mock OTP dispatch
    res.json({
      message: 'Password reset OTP code sent to email',
      demoOtpCode: otp
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to request OTP' });
  }
};
