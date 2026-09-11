import { Router } from 'express';
import {
  getAllListings,
  getMyListings,
  getListingById,
  getListingSharePage,
  createListing,
  updateListing,
  updateMyListingStatus,
  deleteListing,
} from '../controllers/listingController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/', getAllListings);
router.get('/mine', authenticateToken, getMyListings);
router.get('/share/:id', getListingSharePage);
router.get('/:id', getListingById);
router.post('/', authenticateToken, createListing);
router.put('/:id', authenticateToken, updateListing);
router.put('/:id/status', authenticateToken, updateMyListingStatus);
router.delete('/:id', authenticateToken, deleteListing);

export default router;
