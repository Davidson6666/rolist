import * as dotenv from 'dotenv';

// Carrega o arquivo de ambiente correto antes de ler qualquer variável.
// Em desenvolvimento, usa .env.development; em produção, usa .env.
const nodeEnv = process.env.NODE_ENV ?? 'development';
if (nodeEnv === 'development') {
  dotenv.config({ path: '.env.development' });
} else {
  dotenv.config();
}

import { randomBytes } from 'crypto';

const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET;

if (isProduction && (!jwtSecret || jwtSecret.length < 32 || jwtSecret === 'secret')) {
  throw new Error('JWT_SECRET precisa ter ao menos 32 caracteres em produção.');
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: parseInt(process.env.DB_PORT || '5432'),
  DB_USER: process.env.DB_USER || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'cybertec-marketplace',
  DB_SSL: process.env.DB_SSL === 'true',
  DB_SSL_REJECT_UNAUTHORIZED: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  // Desenvolvimento sem .env recebe uma chave aleatória por execução, nunca
  // uma senha padrão previsível. Sessões locais expiram ao reiniciar, o que é
  // intencional nesse cenário.
  JWT_SECRET: jwtSecret || randomBytes(48).toString('base64url'),
  JWT_ISSUER: process.env.JWT_ISSUER || 'rolist-api',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE || 'rolist-web',
  // O cadastro não deve depender do SES. A confirmação por WhatsApp passa a
  // ser o canal de aviso configurável; e-mail continua sendo o identificador
  // de login, mas não bloqueia a criação da conta.
  EMAIL_VERIFICATION_REQUIRED: false,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  ADMIN_PASSWORD_REVISION: process.env.ADMIN_PASSWORD_REVISION || '1',
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  GOOGLE_OAUTH_REDIRECT_URI: process.env.GOOGLE_OAUTH_REDIRECT_URI || '',
  PORT: parseInt(process.env.PORT || '3000'),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  GOOGLE_GEMINI_API_KEY: process.env.GOOGLE_GEMINI_API_KEY || '',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  AWS_REGION: process.env.AWS_REGION || 'sa-east-1',
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || '',
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || '',
  AWS_SES_ENDPOINT: process.env.AWS_SES_ENDPOINT || '',
  AWS_SES_PORT: process.env.AWS_SES_PORT || '587',
  AWS_SES_USERNAME: process.env.AWS_SES_USERNAME || '',
  AWS_SES_PASSWORD: process.env.AWS_SES_PASSWORD || '',
  AWS_SES_FROM_EMAIL: process.env.AWS_SES_FROM_EMAIL || '',
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID || '',
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN || '',
  TWILIO_WHATSAPP_FROM: process.env.TWILIO_WHATSAPP_FROM || '',
  WHATSAPP_ADMIN_PHONE: process.env.WHATSAPP_ADMIN_PHONE || '',
  // SIDs dos templates aprovados no Content Template Builder da Twilio.
  // Sem eles, o Sandbox ainda pode enviar mensagens livres dentro da janela
  // de 24 horas iniciada pelo usuário, mas produção exige templates.
  TWILIO_WHATSAPP_CHAT_TEMPLATE_SID: process.env.TWILIO_WHATSAPP_CHAT_TEMPLATE_SID || '',
  TWILIO_WHATSAPP_PLAN_REQUEST_TEMPLATE_SID: process.env.TWILIO_WHATSAPP_PLAN_REQUEST_TEMPLATE_SID || '',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
} as const;
