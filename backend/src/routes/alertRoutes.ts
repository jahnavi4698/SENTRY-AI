import { Router } from 'express';
import { getAlerts, acknowledgeAlert, triggerManualEmergency } from '../controllers/alertController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', getAlerts);
router.post('/:id/acknowledge', authenticateToken, acknowledgeAlert);
router.post('/emergency', authenticateToken, triggerManualEmergency);

export default router;
