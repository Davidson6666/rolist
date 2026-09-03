import Stripe from 'stripe';
import { env } from '../config/env';
import database from '../config/database';

const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

export const createCheckoutSession = async (
  planId: number,
  vendedorId: string,
  listingId: string
): Promise<string | null> => {
  try {
    // Busca plano
    const planResult = await database.query(
      'SELECT * FROM plans WHERE id = $1 AND ativo = true',
      [planId]
    );

    if (planResult.rows.length === 0) {
      throw new Error('Plano não encontrado');
    }

    const plan = planResult.rows[0];

    // Cria session no Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: plan.nome,
              description: `Destaque do anúncio por ${plan.duracao_dias} dias`,
            },
            unit_amount: Math.round(plan.preco_reais * 100), // Stripe usa centavos
          },
          quantity: 1,
        },
      ],
      success_url: `${env.CORS_ORIGIN}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.CORS_ORIGIN}/checkout/cancel`,
      metadata: {
        planId: planId.toString(),
        vendedorId,
        listingId,
      },
    });

    return session.url;
  } catch (error) {
    console.error('Erro ao criar checkout session:', error);
    throw error;
  }
};

export const verifyWebhookSignature = (body: string, sig: string) => {
  try {
    return stripe.webhooks.constructEvent(body, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    console.error('Erro ao verificar webhook:', error);
    throw error;
  }
};

export default stripe;
