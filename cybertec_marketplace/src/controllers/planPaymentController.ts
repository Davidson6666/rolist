import { Request, Response } from 'express';
import database from '../config/database';
import { sendPlanPaymentWhatsAppNotification } from '../services/whatsAppService';
import { notify } from '../services/notificationService';

/** Cria uma solicitação para conferência manual do pagamento do plano. */
export const createPlanPaymentRequest = async (req: Request, res: Response) => {
  try {
    const { plan_name, listing_id } = req.body;
    const userId = req.user?.id;

    if (typeof plan_name !== 'string' || !plan_name.trim() || (listing_id !== undefined && typeof listing_id !== 'string')) {
      return res.status(400).json({ error: 'plan_name inválido' });
    }

    const validation = await database.query('SELECT id AS plan_id, preco_reais FROM plans WHERE nome = $1 AND ativo = TRUE', [plan_name.trim()]);
    if (validation.rows.length === 0) {
      return res.status(400).json({ error: 'Plano inválido para esta solicitação' });
    }

    if (listing_id) {
      const listing = await database.query("SELECT id FROM listings WHERE id = $1 AND vendedor_id = $2 AND status NOT IN ('vendido', 'removido')", [listing_id, userId]);
      if (listing.rows.length === 0) return res.status(400).json({ error: 'Anúncio inválido para esta solicitação' });
    }

    const existing = await database.query(
      `SELECT id FROM plan_payment_requests
       WHERE status = 'pendente' AND (
         listing_id = $1 OR ($1::uuid IS NULL AND usuario_id = $2 AND plan_id = $3 AND listing_id IS NULL)
       )`,
      [listing_id || null, userId, validation.rows[0].plan_id]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Já existe um pagamento pendente para este anúncio' });
    }

    const result = await database.query(
      `INSERT INTO plan_payment_requests (usuario_id, plan_id, listing_id)
       VALUES ($1, $2, $3)
       RETURNING id, status, criado_em`,
      [userId, validation.rows[0].plan_id, listing_id || null]
    );

    const user = await database.query('SELECT nome, telefone FROM users WHERE id = $1', [userId]);
    const listing = listing_id
      ? await database.query('SELECT titulo FROM listings WHERE id = $1', [listing_id])
      : null;
    const requester = user.rows[0];

    // Notifica todos os admins via sistema interno
    const admins = await database.query("SELECT id FROM users WHERE admin = TRUE AND banido = FALSE");
    for (const admin of admins.rows) {
      await notify({
        usuarioId: admin.id,
        tipo: 'sistema',
        titulo: 'Nova solicitação de plano',
        mensagem: `Usuário ${requester?.nome || 'Não identificado'} solicitou o plano ${plan_name.trim()}. Aguardando pagamento.`,
        referenciaId: result.rows[0].id,
      });
    }

    void sendPlanPaymentWhatsAppNotification({
      plan: `${plan_name.trim()} — R$ ${Number(validation.rows[0].preco_reais).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      userName: requester?.nome || 'Não identificado',
      phone: requester?.telefone || 'Não informado',
      product: listing?.rows[0]?.titulo || 'Será escolhido após aprovação',
    });

    return res.status(201).json({ request: result.rows[0] });
  } catch (error) {
    console.error('Erro ao criar solicitação de pagamento de plano:', error);
    return res.status(400).json({ error: 'Não foi possível registrar a solicitação de pagamento' });
  }
};

export const listMyApprovedPlanPayments = async (req: Request, res: Response) => {
  const result = await database.query(
    `SELECT r.id, p.nome AS plano_nome, r.criado_em, r.analisado_em FROM plan_payment_requests r
     JOIN plans p ON p.id = r.plan_id
     WHERE r.usuario_id = $1 AND r.status = 'aprovado' AND r.listing_id IS NULL
     ORDER BY r.analisado_em ASC`,
    [req.user?.id]
  );
  return res.json(result.rows);
};

export const assignListingToApprovedPlan = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params;
    const { listing_id } = req.body;
    const userId = req.user?.id;
    if (typeof listing_id !== 'string') return res.status(400).json({ error: 'listing_id é obrigatório' });

    const listing = await database.query(
      "SELECT id FROM listings WHERE id = $1 AND vendedor_id = $2 AND status NOT IN ('vendido', 'removido')",
      [listing_id, userId]
    );
    if (!listing.rows.length) return res.status(400).json({ error: 'Anúncio inválido' });
    const request = await database.query(
      `UPDATE plan_payment_requests SET listing_id = $2
       WHERE id = $1 AND usuario_id = $3 AND status = 'aprovado' AND listing_id IS NULL
       RETURNING plan_id`,
      [requestId, listing_id, userId]
    );
    if (!request.rows.length) return res.status(404).json({ error: 'Plano aprovado não encontrado' });
    const plan = await database.query('SELECT preco_reais, duracao_dias FROM plans WHERE id = $1', [request.rows[0].plan_id]);
    const dataExpiracao = new Date(Date.now() + Number(plan.rows[0].duracao_dias) * 24 * 60 * 60 * 1000);
    await database.query(`INSERT INTO subscriptions (vendedor_id, listing_id, plan_id, status, data_expiracao) VALUES ($1, $2, $3, 'ativa', $4)`, [userId, listing_id, request.rows[0].plan_id, dataExpiracao]);
    await database.query('UPDATE listings SET destacado = TRUE, destaque_expira_em = $2 WHERE id = $1', [listing_id, dataExpiracao]);
    await database.query(`INSERT INTO earnings (tipo, usuario_id, valor, reference_id) VALUES ('plano_destaque', $1, $2, $3)`, [userId, plan.rows[0].preco_reais, requestId]);
    return res.json({ success: true });
  } catch (error) {
    console.error('Erro ao aplicar plano aprovado:', error);
    return res.status(400).json({ error: 'Não foi possível aplicar o plano ao anúncio' });
  }
};

export const cancelPlanPaymentRequest = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    // Remove solicitações pendentes do usuário sem listing_id (compras diretas da tela de planos)
    const result = await database.query(
      `DELETE FROM plan_payment_requests
       WHERE usuario_id = $1 AND status = 'pendente' AND listing_id IS NULL
       RETURNING id`,
      [userId]
    );
    // Remove notificações relacionadas
    if (result.rows.length > 0) {
      await database.query(
        `DELETE FROM notifications WHERE referencia_id IN (${result.rows.map(r => `'${r.id}'`).join(',')}) AND tipo = 'sistema' AND titulo = 'Nova solicitação de plano'`
      );
    }
    return res.json({ success: true, deleted: result.rows.length });
  } catch (error) {
    console.error('Erro ao cancelar solicitação de pagamento:', error);
    return res.status(400).json({ error: 'Não foi possível cancelar a solicitação' });
  }
};
