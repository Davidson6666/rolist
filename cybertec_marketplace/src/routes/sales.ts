import { Router } from 'express';
import { listMySales, markAsSold } from '../controllers/saleController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);
router.post('/', markAsSold);
router.get('/mine', listMySales);

export default router;
