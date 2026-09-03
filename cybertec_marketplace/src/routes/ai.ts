import { Router } from 'express';
import { answerHelp } from '../controllers/aiController';
import { analisarTitulo, analisarImagem } from '../controllers/aiAnalysisController';

const router = Router();

router.post('/help', answerHelp);
router.post('/analisar-titulo', analisarTitulo);
router.post('/analisar-imagem', analisarImagem);

export default router;