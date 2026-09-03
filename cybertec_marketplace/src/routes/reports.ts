import { Router } from 'express';
import { createReport } from '../controllers/reportController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/', authenticateToken, createReport);

export default router;
