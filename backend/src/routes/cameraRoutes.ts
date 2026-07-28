import { Router } from 'express';
import { getCameras, createCamera, updateCamera, deleteCamera } from '../controllers/cameraController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/', getCameras);
router.post('/', authenticateToken, authorizeRoles('Super Admin', 'Admin'), createCamera);
router.put('/:id', authenticateToken, authorizeRoles('Super Admin', 'Admin'), updateCamera);
router.delete('/:id', authenticateToken, authorizeRoles('Super Admin'), deleteCamera);

export default router;
