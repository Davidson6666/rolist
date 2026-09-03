import { Router } from 'express';
import { getMyProfile, updateMyProfile } from '../controllers/profileController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();
router.get('/me', authenticateToken, getMyProfile);
router.put('/me', authenticateToken, updateMyProfile);
export default router;
