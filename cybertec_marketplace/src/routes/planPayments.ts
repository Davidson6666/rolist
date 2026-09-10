import { Router } from 'express';
import { assignListingToApprovedPlan, createPlanPaymentRequest, listMyApprovedPlanPayments } from '../controllers/planPaymentController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/', authenticateToken, createPlanPaymentRequest);
router.get('/mine', authenticateToken, listMyApprovedPlanPayments);
router.put('/:requestId/listing', authenticateToken, assignListingToApprovedPlan);

export default router;
