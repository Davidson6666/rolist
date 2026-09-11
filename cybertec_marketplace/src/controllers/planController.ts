import { Request, Response } from 'express';
import database from '../config/database';
import { Plan } from '../models/types';
import { sendWhatsAppToAdmin } from '../services/whatsAppService';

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

export const logPlanInterest = async (req: Request, res: Response) => {
  const { planId } = req.params;
  const userId = req.user?.id;

  try {
    // Salva o interesse mesmo sem usuário logado — serve para lead generation.
    const ip = req.ip || req.connection?.remoteAddress || 'desconhecido';
    await database.query(
      `INSERT INTO plan_interests (plan_id, usuario_id, ip, "createdAt")
       VALUES ((SELECT id FROM plans WHERE nome = $1), $2, $3, now())`,
      [planId, userId || null, ip]
    );

    // Dispara aviso por WhatsApp para o admin (55 44 99104 5488).
    const clientMessage =
      userId
        ? `Rolist: alguém clicou em "Comprar plano".\nPlano: id=${planId}\nUsuário: ${userId}\nIP: ${ip}`
        : `Rolist: alguém clicou em "Comprar plano" sem estar logado.\nPlano: id=${planId}\nIP: ${ip}`;

    await sendWhatsAppToAdmin(clientMessage);

    return res.json({ ok: true });
  } catch (error) {
    console.error('Erro ao registrar interesse no plano:', error);
    return res.status(500).json({ error: 'Não foi possível registrar o interesse.' });
  }
};
