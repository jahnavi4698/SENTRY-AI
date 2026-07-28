import { Router } from 'express';
import { registerUser, loginUser, requestPasswordOTP } from '../controllers/authController';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', requestPasswordOTP);

export default router;
