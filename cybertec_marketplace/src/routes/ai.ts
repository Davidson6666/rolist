import { Router } from 'express';
import { answerHelp } from '../controllers/aiController';
import { analisarTitulo, analisarImagem } from '../controllers/aiAnalysisController';
import { rateLimit } from '../middlewares/rateLimit';

const router = Router();

const aiRateLimit = rateLimit({ windowMs: 60_000, maxRequests: 12, message: 'Muitas solicitações de IA. Aguarde um minuto.' });
router.post('/help', aiRateLimit, answerHelp);
router.post('/analisar-titulo', aiRateLimit, analisarTitulo);
router.post('/analisar-imagem', aiRateLimit, analisarImagem);

export default router;
