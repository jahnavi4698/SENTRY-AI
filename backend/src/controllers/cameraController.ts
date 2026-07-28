import { Request, Response } from 'express';
import Camera from '../models/Camera';

// Pre-seeded demo camera feeds
const DEMO_CAMERAS = [
  {
    cameraId: 'CAM-101',
    name: 'Main Gate Entrance Corridor',
    location: 'North Plaza Gate 1',
    rtspUrl: 'rtsp://simulator/cam101',
    resolution: '1920x1080',
    fps: 30,
    status: 'ONLINE',
    gridRows: 3,
    gridCols: 3,
    criticalPrsThreshold: 60.0,
    maxCapacity: 45,
    isSimulated: true
  },
  {
    cameraId: 'CAM-102',
    name: 'Central Turnstile Bottleneck',
    location: 'Concourse Level B',
    rtspUrl: 'rtsp://simulator/cam102',
    resolution: '1920x1080',
    fps: 30,
    status: 'ONLINE',
    gridRows: 3,
    gridCols: 3,
    criticalPrsThreshold: 55.0,
    maxCapacity: 50,
    isSimulated: true
  },
  {
    cameraId: 'CAM-103',
    name: 'South Exit Escalator Plaza',
    location: 'South Terminal Wing',
    rtspUrl: 'rtsp://simulator/cam103',
    resolution: '1920x1080',
    fps: 30,
    status: 'ONLINE',
    gridRows: 3,
    gridCols: 3,
    criticalPrsThreshold: 70.0,
    maxCapacity: 60,
    isSimulated: true
  },
  {
    cameraId: 'CAM-104',
    name: 'VIP Pavilion Walkway',
    location: 'Upper West Promenade',
    rtspUrl: 'rtsp://simulator/cam104',
    resolution: '1920x1080',
    fps: 30,
    status: 'ONLINE',
    gridRows: 4,
    gridCols: 4,
    criticalPrsThreshold: 65.0,
    maxCapacity: 40,
    isSimulated: true
  }
];

export const getCameras = async (req: Request, res: Response) => {
  try {
    const cameras = await Camera.find().lean();
    if (cameras.length === 0) {
      return res.json(DEMO_CAMERAS);
    }
    res.json(cameras);
  } catch (err: any) {
    res.json(DEMO_CAMERAS);
  }
};

export const createCamera = async (req: Request, res: Response) => {
  try {
    const newCamera = new Camera(req.body);
    await newCamera.save();
    res.status(201).json(newCamera);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to add camera' });
  }
};

export const updateCamera = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Camera.findOneAndUpdate({ cameraId: id }, req.body, { new: true });
    res.json(updated || { message: 'Updated camera settings' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update camera' });
  }
};

export const deleteCamera = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await Camera.deleteOne({ cameraId: id });
    res.json({ message: `Camera ${id} deleted successfully` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete camera' });
  }
};
