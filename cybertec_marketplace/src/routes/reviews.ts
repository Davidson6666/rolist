import { Router } from 'express';
import { createReview, listReviewsForUser } from '../controllers/reviewController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/user/:userId', listReviewsForUser);
router.post('/', authenticateToken, createReview);

export default router;
