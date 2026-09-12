import { Router } from 'express';
import { assignListingToApprovedPlan, cancelPlanPaymentRequest, createPlanPaymentRequest, listMyApprovedPlanPayments } from '../controllers/planPaymentController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/', authenticateToken, createPlanPaymentRequest);
router.get('/mine', authenticateToken, listMyApprovedPlanPayments);
router.put('/:requestId/listing', authenticateToken, assignListingToApprovedPlan);
router.delete('/', authenticateToken, cancelPlanPaymentRequest);

export default router;
