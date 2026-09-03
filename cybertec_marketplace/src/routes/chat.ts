import { Router } from 'express';
import {
  startConversation,
  listConversations,
  getMessages,
  sendMessage,
} from '../controllers/chatController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);

router.post('/conversations', startConversation);
router.get('/conversations', listConversations);
router.get('/conversations/:conversationId/messages', getMessages);
router.post('/conversations/:conversationId/messages', sendMessage);

export default router;
