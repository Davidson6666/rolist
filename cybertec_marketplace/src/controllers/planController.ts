import { Request, Response } from 'express';
import database from '../config/database';
import { Plan } from '../models/types';

export const getAllPlans = async (req: Request, res: Response) => {
  try {
    const result = await database.query(
      'SELECT id, nome, preco_reais, duracao_dias FROM plans WHERE ativo = true ORDER BY ordem'
    );

    const plans: Plan[] = result.rows;
    return res.json(plans);
  } catch (error) {
    console.error('Erro ao buscar planos:', error);
    // Nunca falha, retorna vazio
    return res.json([]);
  }
};
