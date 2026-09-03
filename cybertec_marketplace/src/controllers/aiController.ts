import { Request, Response } from 'express';
import { analyzeProductPhoto, answerHelpQuestion } from '../services/geminiService';

export const answerHelp = async (req: Request, res: Response) => {
  try {
    const { question } = req.body;
    if (!question?.trim()) {
      return res.status(400).json({ error: 'question Ã© obrigatÃ³ria' });
    }

    const answer = await answerHelpQuestion(question.trim());
    return res.json({ answer });
  } catch (error) {
    console.error('Erro ao responder dÃºvida com Gemini:', error);
    return res.status(503).json({ error: 'A Central de ajuda estÃ¡ indisponÃ­vel no momento.' });
  }
};

export const analyzePhoto = async (req: Request, res: Response) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'imageUrl é obrigatório' });
    }

    const analysis = await analyzeProductPhoto(imageUrl);

    return res.json({
      brand: analysis.marca,
      model: analysis.modelo,
      specifications: analysis.especificacoes,
      condition: analysis.condicao,
    });
  } catch (error) {
    console.error('Erro ao analisar foto:', error);
    return res.status(400).json({ error: 'Não consegui analisar' });
  }
};
