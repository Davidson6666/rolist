import { Router } from 'express';
import { addFavorite, removeFavorite, listFavorites } from '../controllers/favoriteController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', listFavorites);
router.post('/:listingId', addFavorite);
router.delete('/:listingId', removeFavorite);

export default router;
