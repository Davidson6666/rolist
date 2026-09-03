import { Router } from 'express';
import { createCheckout, handleStripeWebhook } from '../controllers/checkoutController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/plan', authenticateToken, createCheckout);
router.post('/webhook', handleStripeWebhook);

export default router;
