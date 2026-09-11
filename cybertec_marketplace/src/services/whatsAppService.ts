import database from '../config/database';
import { env } from '../config/env';

const toE164Brazil = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('55')) return `+${digits}`;
  return digits.length >= 10 && digits.length <= 11 ? `+55${digits}` : null;
};

const whatsappAddress = (phone: string) => {
  const normalized = toE164Brazil(phone);
  return normalized ? `whatsapp:${normalized}` : null;
};

export const isWhatsAppConfigured = () => Boolean(
  env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_WHATSAPP_FROM
);

/**
 * Envio complementar: uma falha da Twilio nunca interrompe cadastro, login,
 * chat ou a análise de pagamento. No Sandbox, os destinatários precisam ter
 * aderido ao ambiente de teste; em produção, use templates aprovados.
 */
export const sendWhatsApp = async (phone: string, body: string) => {
  if (!isWhatsAppConfigured()) return false;
  const to = whatsappAddress(phone);
  const from = env.TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
    ? env.TWILIO_WHATSAPP_FROM
    : `whatsapp:${env.TWILIO_WHATSAPP_FROM}`;
  if (!to) return false;

  try {
    const credentials = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ To: to, From: from, Body: body }),
      }
    );
    if (!response.ok) {
      const details = await response.text();
      console.error(`Falha ao enviar WhatsApp pela Twilio: ${response.status} ${details}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Falha ao enviar WhatsApp pela Twilio:', error);
    return false;
  }
};

const sendWhatsAppTemplate = async (
  phone: string,
  contentSid: string,
  variables: Record<string, string> = {}
) => {
  if (!isWhatsAppConfigured()) return false;
  const to = whatsappAddress(phone);
  const from = env.TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
    ? env.TWILIO_WHATSAPP_FROM
    : `whatsapp:${env.TWILIO_WHATSAPP_FROM}`;
  if (!to) return false;

  try {
    const credentials = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: to,
          From: from,
          ContentSid: contentSid,
          ...(Object.keys(variables).length ? { ContentVariables: JSON.stringify(variables) } : {}),
        }),
      }
    );
    if (!response.ok) {
      const details = await response.text();
      console.error(`Falha ao enviar template WhatsApp pela Twilio: ${response.status} ${details}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Falha ao enviar template WhatsApp pela Twilio:', error);
    return false;
  }
};

export const sendWhatsAppToUser = async (userId: string, body: string) => {
  const result = await database.query('SELECT telefone FROM users WHERE id = $1', [userId]);
  const phone = result.rows[0]?.telefone;
  return phone ? sendWhatsApp(phone, body) : false;
};

export const sendWhatsAppToAdmin = async (body: string) => {
  if (!env.WHATSAPP_ADMIN_PHONE) return false;
  return sendWhatsApp(env.WHATSAPP_ADMIN_PHONE, body);
};

/** Notifica apenas o destinatário de uma conversa, nunca quem a enviou. */
export const sendChatWhatsAppNotification = async (userId: string) => {
  const result = await database.query('SELECT telefone FROM users WHERE id = $1', [userId]);
  const phone = result.rows[0]?.telefone;
  if (!phone) return false;

  return env.TWILIO_WHATSAPP_CHAT_TEMPLATE_SID
    ? sendWhatsAppTemplate(phone, env.TWILIO_WHATSAPP_CHAT_TEMPLATE_SID)
    : sendWhatsApp(phone, 'Você recebeu uma nova mensagem no Rolist. Acesse sua conta para responder.');
};

export const sendPlanPaymentWhatsAppNotification = async (details: {
  plan: string;
  userName: string;
  phone: string;
  product: string;
}) => {
  if (!env.WHATSAPP_ADMIN_PHONE) return false;
  const fallback = `Rolist: nova solicitação de pagamento.\nUsuário: ${details.userName}\nTelefone: ${details.phone}\nPlano: ${details.plan}\nProduto: ${details.product}\nConfira e aprove ou recuse no painel administrativo.`;

  return env.TWILIO_WHATSAPP_PLAN_REQUEST_TEMPLATE_SID
    ? sendWhatsAppTemplate(env.WHATSAPP_ADMIN_PHONE, env.TWILIO_WHATSAPP_PLAN_REQUEST_TEMPLATE_SID, {
      '1': details.plan,
      '2': details.userName,
      '3': details.phone,
      '4': details.product,
    })
    : sendWhatsApp(env.WHATSAPP_ADMIN_PHONE, fallback);
};
