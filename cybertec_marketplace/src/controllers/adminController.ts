import { Request, Response } from 'express';
import database from '../config/database';
import { notify } from '../services/notificationService';
import { sendWhatsAppToUser } from '../services/whatsAppService';

async function registrarLog(adminId: string | undefined, acao: string, entidade: string, entidadeId?: string, detalhes?: any) {
  try {
    await database.query(
      'INSERT INTO admin_action_logs (admin_id, acao, entidade, entidade_id, detalhes) VALUES ($1, $2, $3, $4, $5)',
      [adminId || null, acao, entidade, entidadeId || null, detalhes ? JSON.stringify(detalhes) : null]
    );
  } catch (error) {
    console.error('Erro ao registrar log de admin:', error);
  }
}

// ---------- Anúncios ----------

export const listPendingListings = async (req: Request, res: Response) => {
  try {
    const result = await database.query(
      `SELECT l.*, u.nome AS vendedor_nome, u.email AS vendedor_email
       FROM listings l
       JOIN users u ON u.id = l.vendedor_id
       WHERE l.status = 'pendente_aprovacao'
       ORDER BY l.criado_em ASC`
    );
    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar anúncios pendentes:', error);
    return res.status(500).json({ error: 'Erro ao listar anúncios pendentes' });
  }
};

export const listAllListings = async (req: Request, res: Response) => {
  try {
    const { status, busca } = req.query as Record<string, string>;
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (status) {
      params.push(status);
      conditions.push(`l.status = $${params.length}`);
    }
    if (busca) {
      params.push(`%${busca}%`);
      conditions.push(`(l.titulo ILIKE $${params.length} OR u.nome ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await database.query(
      `SELECT l.*, u.nome AS vendedor_nome, u.email AS vendedor_email,
        (SELECT url_imagem FROM listing_images WHERE listing_id = l.id ORDER BY ordem LIMIT 1) AS foto_principal
       FROM listings l
       JOIN users u ON u.id = l.vendedor_id
       ${where}
       ORDER BY l.criado_em DESC
       LIMIT 200`,
      params
    );
    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar todos os anúncios:', error);
    return res.status(500).json({ error: 'Erro ao listar anúncios' });
  }
};

export const updateListingStatus = async (req: Request, res: Response) => {
  try {
    const { listing_id } = req.params;
    const { status } = req.body;
    const validStatuses = ['ativo', 'pausado', 'removido', 'vendido'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Status inválido para esta ação' });
    }

    const result = await database.query(
      'UPDATE listings SET status = $2 WHERE id = $1 RETURNING vendedor_id, titulo, status',
      [listing_id, status]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Anúncio não encontrado' });

    await registrarLog(req.user?.id, `alterar_status_${status}`, 'listing', listing_id);
    if (status === 'pausado' || status === 'removido') {
      notify({
        usuarioId: result.rows[0].vendedor_id,
        tipo: 'sistema',
        titulo: status === 'pausado' ? 'Seu anúncio foi pausado' : 'Seu anúncio foi removido',
        mensagem: result.rows[0].titulo,
        referenciaId: listing_id,
      });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao alterar status do anúncio:', error);
    return res.status(400).json({ error: 'Erro ao alterar status do anúncio' });
  }
};

export const approveListing = async (req: Request, res: Response) => {
  try {
    const { listing_id } = req.params;
    const adminId = req.user?.id;

    const listing = await database.query(
      "UPDATE listings SET status = 'ativo' WHERE id = $1 RETURNING vendedor_id, titulo",
      [listing_id]
    );

    if (listing.rows.length === 0) {
      return res.status(404).json({ error: 'Anúncio não encontrado' });
    }

    await registrarLog(adminId, 'aprovar_anuncio', 'listing', listing_id);

    notify({
      usuarioId: listing.rows[0].vendedor_id,
      tipo: 'anuncio_aprovado',
      titulo: 'Seu anúncio foi aprovado',
      mensagem: listing.rows[0].titulo,
      referenciaId: listing_id,
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('Erro ao aprovar anúncio:', error);
    return res.status(400).json({ error: 'Erro ao aprovar anúncio' });
  }
};

export const rejectListing = async (req: Request, res: Response) => {
  try {
    const { listing_id } = req.params;
    const { motivo } = req.body;
    const adminId = req.user?.id;

    const listing = await database.query(
      "UPDATE listings SET status = 'rejeitado', motivo_rejeicao = $2 WHERE id = $1 RETURNING vendedor_id, titulo",
      [listing_id, motivo || null]
    );

    if (listing.rows.length === 0) {
      return res.status(404).json({ error: 'Anúncio não encontrado' });
    }

    await registrarLog(adminId, 'rejeitar_anuncio', 'listing', listing_id, { motivo });

    notify({
      usuarioId: listing.rows[0].vendedor_id,
      tipo: 'anuncio_rejeitado',
      titulo: 'Seu anúncio foi rejeitado',
      mensagem: motivo || undefined,
      referenciaId: listing_id,
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('Erro ao rejeitar anúncio:', error);
    return res.status(400).json({ error: 'Erro ao rejeitar anúncio' });
  }
};

// ---------- Usuários ----------

export const listUsers = async (req: Request, res: Response) => {
  try {
    const { busca, banido, page = '1' } = req.query as Record<string, string>;
    const pageNum = parseInt(page) || 1;
    const limit = 30;
    const offset = (pageNum - 1) * limit;

    const condicoes: string[] = [];
    const params: any[] = [];
    let i = 1;

    if (busca) {
      condicoes.push(`(nome ILIKE $${i} OR email ILIKE $${i})`);
      params.push(`%${busca}%`);
      i++;
    }
    if (banido !== undefined) {
      condicoes.push(`banido = $${i}`);
      params.push(banido === 'true');
      i++;
    }

    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';

    const result = await database.query(
      `SELECT id, email, nome, telefone, tipo_vendedor, reputacao_media, total_vendas,
              banido, admin, email_verificado, criado_em
       FROM users ${where}
       ORDER BY criado_em DESC
       LIMIT ${limit} OFFSET ${offset}`,
      params
    );

    return res.json({ data: result.rows, page: pageNum });
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    return res.status(500).json({ error: 'Erro ao listar usuários' });
  }
};

export const banUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { motivo } = req.body;
    const adminId = req.user?.id;

    if (userId === adminId) {
      return res.status(400).json({ error: 'Você não pode banir a si mesmo' });
    }

    const result = await database.query(
      'UPDATE users SET banido = TRUE, motivo_banimento = $2 WHERE id = $1 RETURNING id',
      [userId, motivo || null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    await registrarLog(adminId, 'banir_usuario', 'user', userId, { motivo });

    return res.json({ banido: true });
  } catch (error) {
    console.error('Erro ao banir usuário:', error);
    return res.status(400).json({ error: 'Erro ao banir usuário' });
  }
};

export const unbanUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const adminId = req.user?.id;

    const result = await database.query(
      'UPDATE users SET banido = FALSE, motivo_banimento = NULL WHERE id = $1 RETURNING id',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    await registrarLog(adminId, 'desbanir_usuario', 'user', userId);

    return res.json({ banido: false });
  } catch (error) {
    console.error('Erro ao desbanir usuário:', error);
    return res.status(400).json({ error: 'Erro ao desbanir usuário' });
  }
};

// ---------- Denúncias ----------

export const listReports = async (req: Request, res: Response) => {
  try {
    const { status } = req.query as Record<string, string>;

    const where = status ? 'WHERE r.status = $1' : '';
    const params = status ? [status] : [];

    const result = await database.query(
      `SELECT r.*, u.nome AS reportado_por_nome
       FROM reports r
       JOIN users u ON u.id = r.reportado_por
       ${where}
       ORDER BY r.criado_em DESC`,
      params
    );

    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar denúncias:', error);
    return res.status(500).json({ error: 'Erro ao listar denúncias' });
  }
};

export const updateReportStatus = async (req: Request, res: Response) => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;
    const adminId = req.user?.id;

    const validos = ['em_analise', 'resolvido', 'arquivado'];
    if (!validos.includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }

    const result = await database.query(
      `UPDATE reports SET status = $2, resolvido_por = $3, resolvido_em = NOW()
       WHERE id = $1 RETURNING *`,
      [reportId, status, adminId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Denúncia não encontrada' });
    }

    await registrarLog(adminId, 'atualizar_denuncia', 'report', reportId, { status });

    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar denúncia:', error);
    return res.status(400).json({ error: 'Erro ao atualizar denúncia' });
  }
};

// ---------- Dashboard ----------

export const getStats = async (_req: Request, res: Response) => {
  try {
    const statsResult = await database.query('SELECT * FROM admin_dashboard_stats');
    const comissaoResult = await database.query(
      "SELECT COALESCE(SUM(comissao), 0) AS comissao_total FROM sales"
    );
    const lucroPlanosResult = await database.query(
      "SELECT COALESCE(SUM(valor), 0) AS lucro_planos FROM earnings WHERE tipo = 'plano_destaque'"
    );
    const visitsResult = await database.query(
      `SELECT COUNT(DISTINCT visitor_id) AS visitas_total,
              COUNT(DISTINCT visitor_id) FILTER (WHERE visit_date = CURRENT_DATE) AS visitas_hoje
       FROM site_visits`
    );

    return res.json({
      ...statsResult.rows[0],
      comissao_total: comissaoResult.rows[0].comissao_total,
      lucro_planos: lucroPlanosResult.rows[0].lucro_planos,
      ...visitsResult.rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
};

export const listAdminLogs = async (_req: Request, res: Response) => {
  try {
    const result = await database.query(
      `SELECT l.*, u.nome AS admin_nome
       FROM admin_action_logs l
       LEFT JOIN users u ON u.id = l.admin_id
       ORDER BY l.criado_em DESC
       LIMIT 100`
    );
    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar logs administrativos:', error);
    return res.status(500).json({ error: 'Erro ao listar logs administrativos' });
  }
};

export const listSales = async (_req: Request, res: Response) => {
  try {
    const result = await database.query(
      `SELECT s.*, l.titulo AS anuncio_titulo, vendedor.nome AS vendedor_nome,
              comprador.nome AS comprador_nome
       FROM sales s
       JOIN listings l ON l.id = s.listing_id
       JOIN users vendedor ON vendedor.id = s.vendedor_id
       LEFT JOIN users comprador ON comprador.id = s.comprador_id
       ORDER BY s.data_venda DESC
       LIMIT 100`
    );
    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar vendas:', error);
    return res.status(500).json({ error: 'Erro ao listar vendas' });
  }
};

// ---------- Pagamentos de planos ----------

export const listPlanPaymentRequests = async (_req: Request, res: Response) => {
  try {
    const result = await database.query(
      `SELECT r.*, u.nome AS usuario_nome, u.email AS usuario_email,
              p.nome AS plano_nome, p.preco_reais, p.duracao_dias,
              l.titulo AS anuncio_titulo
       FROM plan_payment_requests r
       JOIN users u ON u.id = r.usuario_id
       JOIN plans p ON p.id = r.plan_id
       LEFT JOIN listings l ON l.id = r.listing_id
       WHERE r.status = 'pendente'
       ORDER BY r.criado_em ASC`
    );
    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar pagamentos de planos:', error);
    return res.status(500).json({ error: 'Erro ao listar pagamentos de planos' });
  }
};

export const approvePlanPaymentRequest = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params;
    const adminId = req.user?.id;
    const request = await database.query(
      `UPDATE plan_payment_requests SET status = 'aprovado', analisado_por = $2, analisado_em = NOW()
       WHERE id = $1 AND status = 'pendente'
       RETURNING usuario_id, plan_id, listing_id`,
      [requestId, adminId]
    );
    if (request.rows.length === 0) {
      return res.status(404).json({ error: 'Solicitação pendente não encontrada' });
    }

    const payment = request.rows[0];
    const planResult = await database.query(
      'SELECT nome, preco_reais, duracao_dias FROM plans WHERE id = $1',
      [payment.plan_id]
    );
    if (planResult.rows.length === 0) return res.status(400).json({ error: 'Plano não encontrado' });

    const plan = planResult.rows[0];
    if (!payment.listing_id) {
      await registrarLog(adminId, 'aprovar_pagamento_plano', 'plan_payment_request', requestId, { planId: payment.plan_id });
      await notify({
        usuarioId: payment.usuario_id,
        tipo: 'sistema',
        titulo: 'Seu pagamento foi aprovado',
        mensagem: `O plano ${plan.nome} está disponível. Agora escolha o produto que receberá o destaque.`,
      });
      void sendWhatsAppToUser(payment.usuario_id, `Seu pagamento do plano ${plan.nome} foi aprovado no Rolist. Agora escolha o produto que receberá o destaque.`);
      return res.json({ success: true, aguarda_escolha_do_anuncio: true });
    }

    const dataExpiracao = new Date(Date.now() + Number(plan.duracao_dias) * 24 * 60 * 60 * 1000);
    await database.query(
      `INSERT INTO subscriptions (vendedor_id, listing_id, plan_id, status, data_expiracao)
       VALUES ($1, $2, $3, 'ativa', $4)`,
      [payment.usuario_id, payment.listing_id, payment.plan_id, dataExpiracao]
    );
    await database.query(
      'UPDATE listings SET destacado = TRUE, destaque_expira_em = $2 WHERE id = $1',
      [payment.listing_id, dataExpiracao]
    );
    await database.query(
      `INSERT INTO earnings (tipo, usuario_id, valor, reference_id)
       VALUES ('plano_destaque', $1, $2, $3)`,
      [payment.usuario_id, plan.preco_reais, requestId]
    );
    await registrarLog(adminId, 'aprovar_pagamento_plano', 'plan_payment_request', requestId, { listingId: payment.listing_id, planId: payment.plan_id });
    await notify({
      usuarioId: payment.usuario_id,
      tipo: 'destaque_ativado',
      titulo: 'Seu plano foi aprovado',
      mensagem: `O plano ${plan.nome} já está ativo no anúncio selecionado.`,
      referenciaId: payment.listing_id,
    });
    void sendWhatsAppToUser(payment.usuario_id, `Seu plano ${plan.nome} foi aprovado e já está ativo no anúncio selecionado.`);
    return res.json({ success: true, data_expiracao: dataExpiracao });
  } catch (error) {
    console.error('Erro ao aprovar pagamento de plano:', error);
    return res.status(400).json({ error: 'Erro ao aprovar pagamento de plano' });
  }
};

export const rejectPlanPaymentRequest = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params;
    const { motivo } = req.body;
    const adminId = req.user?.id;
    const result = await database.query(
      `UPDATE plan_payment_requests
       SET status = 'recusado', analisado_por = $2, analisado_em = NOW(), motivo_recusa = $3
       WHERE id = $1 AND status = 'pendente'
       RETURNING usuario_id, listing_id`,
      [requestId, adminId, motivo || null]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Solicitação pendente não encontrada' });

    await registrarLog(adminId, 'recusar_pagamento_plano', 'plan_payment_request', requestId, { motivo });
    await notify({
      usuarioId: result.rows[0].usuario_id,
      tipo: 'sistema',
      titulo: 'Pagamento do plano não aprovado',
      mensagem: motivo || 'Não foi possível confirmar o pagamento. Entre em contato com o suporte se precisar.',
      referenciaId: result.rows[0].listing_id,
    });
    void sendWhatsAppToUser(result.rows[0].usuario_id, `O pagamento do seu plano no Rolist não foi aprovado. ${motivo || 'Entre em contato com o suporte se precisar.'}`);
    return res.json({ success: true });
  } catch (error) {
    console.error('Erro ao recusar pagamento de plano:', error);
    return res.status(400).json({ error: 'Erro ao recusar pagamento de plano' });
  }
};
