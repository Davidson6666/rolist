import { Router } from 'express';
import {
  approveListing,
  rejectListing,
  listPendingListings,
  getStats,
  listUsers,
  banUser,
  unbanUser,
  listReports,
  updateReportStatus,
  listAdminLogs,
  listSales,
  listAllListings,
  updateListingStatus,
} from '../controllers/adminController';
import { authenticateToken } from '../middlewares/auth';
import { requireAdmin } from '../middlewares/requireAdmin';

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get('/stats', getStats);
router.get('/logs', listAdminLogs);
router.get('/sales', listSales);

router.get('/listings/pending', listPendingListings);
router.get('/listings', listAllListings);
router.put('/listings/:listing_id/approve', approveListing);
router.put('/listings/:listing_id/reject', rejectListing);
router.put('/listings/:listing_id/status', updateListingStatus);

router.get('/users', listUsers);
router.put('/users/:userId/ban', banUser);
router.put('/users/:userId/unban', unbanUser);

router.get('/reports', listReports);
router.put('/reports/:reportId', updateReportStatus);

export default router;
