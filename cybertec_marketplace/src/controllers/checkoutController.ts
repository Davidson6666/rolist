import { Request, Response } from 'express';
import { createCheckoutSession, verifyWebhookSignature } from '../services/stripeService';
import database from '../config/database';

export const createCheckout = async (req: Request, res: Response) => {
  try {
    const { plan_id, listing_id } = req.body;
    const userId = req.user?.id;

    if (!plan_id || !listing_id) {
      return res.status(400).json({ error: 'plan_id e listing_id são obrigatórios' });
    }

    // Valida se listing pertence ao vendedor
    const listingResult = await database.query(
      'SELECT * FROM listings WHERE id = $1 AND vendedor_id = $2',
      [listing_id, userId]
    );

    if (listingResult.rows.length === 0) {
      return res.status(400).json({ error: 'Anúncio não encontrado ou não autorizado' });
    }

    // Cria checkout session
    const checkoutUrl = await createCheckoutSession(plan_id, userId!, listing_id);

    if (!checkoutUrl) {
      return res.status(400).json({ error: 'Erro ao criar sessão de checkout' });
    }

    return res.json({ url: checkoutUrl });
  } catch (error) {
    console.error('Erro ao criar checkout:', error);
    return res.status(400).json({ error: 'Erro ao criar checkout' });
  }
};

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  try {
    const event = verifyWebhookSignature(req.body, sig);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      const metadata = session.metadata;

      const planId = parseInt(metadata.planId);
      const vendedorId = metadata.vendedorId;
      const listingId = metadata.listingId;

      // Busca plano para pegar duração
      const planResult = await database.query(
        'SELECT duracao_dias, preco_reais FROM plans WHERE id = $1',
        [planId]
      );

      if (planResult.rows.length === 0) {
        return res.status(400).json({ error: 'Plano não encontrado' });
      }

      const plan = planResult.rows[0];
      const dataExpiracao = new Date(Date.now() + plan.duracao_dias * 24 * 60 * 60 * 1000);

      // Insere em subscriptions
      await database.query(
        'INSERT INTO subscriptions (vendedor_id, listing_id, plan_id, status, data_expiracao) VALUES ($1, $2, $3, $4, $5)',
        [vendedorId, listingId, planId, 'ativa', dataExpiracao]
      );

      // Atualiza listing como destacado
      await database.query(
        'UPDATE listings SET destacado = true, destaque_expira_em = $1 WHERE id = $2',
        [dataExpiracao, listingId]
      );

      // Insere em earnings
      await database.query(
        'INSERT INTO earnings (tipo, usuario_id, valor, reference_id) VALUES ($1, $2, $3, $4)',
        ['plano_destaque', vendedorId, plan.preco_reais, session.id]
      );
    }

    return res.json({ received: true });
  } catch (error) {
    console.error('Erro ao processar webhook:', error);
    return res.status(400).json({ error: 'Erro ao processar webhook' });
  }
};
