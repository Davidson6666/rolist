import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import database from '../config/database';
import { env } from '../config/env';

const ses = new SESClient({
  region: env.AWS_REGION,
  credentials: env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
    ? { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY }
    : undefined,
});

export const sendVerificationEmail = async (email: string, nome: string, token: string) => {
  if (!env.AWS_SES_FROM_EMAIL || !env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) {
    throw new Error('O envio de e-mails não está configurado.');
  }

  const verifyUrl = new URL('/', env.CORS_ORIGIN);
  verifyUrl.searchParams.set('verify_email', token);

  await ses.send(new SendEmailCommand({
    Source: env.AWS_SES_FROM_EMAIL,
    Destination: { ToAddresses: [email] },
    Message: {
      Subject: { Data: 'Confirme seu e-mail na Rolist', Charset: 'UTF-8' },
      Body: {
        Text: {
          Charset: 'UTF-8',
          Data: `Olá, ${nome}!\n\nPara concluir seu cadastro na Rolist Marketplace, confirme seu e-mail acessando este link:\n\n${verifyUrl.toString()}\n\nO link expira em 24 horas.`,
        },
      },
    },
  }));
};

/** Envia um aviso simples por e-mail, sem interromper a entrega da mensagem. */
export const sendNewMessageEmail = async (usuarioId: string, preview: string) => {
  if (!env.AWS_SES_FROM_EMAIL || !env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) return;

  try {
    const result = await database.query('SELECT nome, email FROM users WHERE id = $1', [usuarioId]);
    const user = result.rows[0];
    if (!user?.email) return;

    await ses.send(new SendEmailCommand({
      Source: env.AWS_SES_FROM_EMAIL,
      Destination: { ToAddresses: [user.email] },
      Message: {
        Subject: { Data: 'Você recebeu uma nova mensagem na Rolist', Charset: 'UTF-8' },
        Body: {
          Text: {
            Charset: 'UTF-8',
            Data: `Olá, ${user.nome}!\n\nVocê recebeu uma nova mensagem sobre um anúncio na Rolist Marketplace:\n\n“${preview.slice(0, 140)}”\n\nEntre na sua conta para responder.`,
          },
        },
      },
    }));
  } catch (error) {
    // E-mail é complementar: falhar aqui não pode impedir o chat de funcionar.
    console.error('Erro ao enviar e-mail de nova mensagem:', error);
  }
};
