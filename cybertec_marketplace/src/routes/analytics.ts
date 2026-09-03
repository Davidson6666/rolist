import { Router } from 'express';
import { recordVisit } from '../controllers/analyticsController';
import { rateLimit } from '../middlewares/rateLimit';

const router = Router();

router.post('/visit', rateLimit({ windowMs: 60_000, maxRequests: 20 }), recordVisit);

export default router;
