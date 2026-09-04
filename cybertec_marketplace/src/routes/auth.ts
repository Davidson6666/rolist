import { Router } from 'express';
import { register, login, verifyEmail, getCurrentUser } from '../controllers/authController';
import { loginRateLimit, rateLimit, registerRateLimit } from '../middlewares/rateLimit';
import { authenticateToken } from '../middlewares/auth';
import { finishGoogleAuth, startGoogleAuth } from '../controllers/googleAuthController';

const router = Router();

router.post('/register', registerRateLimit, register);
router.post('/login', loginRateLimit, login);
router.get('/verify-email', verifyEmail);
router.get('/me', authenticateToken, getCurrentUser);
// OAuth já é protegido pelo Google; aqui usamos um limite próprio, mais amplo,
// em vez do bloqueio de força bruta reservado ao login com senha.
const googleOAuthRateLimit = rateLimit({ windowMs: 15 * 60 * 1000, maxRequests: 30, keyPrefix: 'google-oauth', message: 'Muitas tentativas de login com Google. Tente novamente em alguns minutos.' });
router.get('/google', googleOAuthRateLimit, startGoogleAuth);
router.get('/google/callback', googleOAuthRateLimit, finishGoogleAuth);

export default router;
