import { Router } from 'express';
import { getAllPlans, logPlanInterest } from '../controllers/planController';
import { rateLimit } from '../middlewares/rateLimit';

const router = Router();

router.get('/', getAllPlans);
router.post('/:planId/interest', rateLimit({ windowMs: 60_000, maxRequests: 10 }), logPlanInterest);

export default router;
