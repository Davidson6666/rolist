import database from './database';
import { env } from './env';
import { hashPassword } from '../utils/hash';

/** Executado uma vez na inicialização, evitando DDL concorrente nas requisições. */
export const initializeDatabase = async () => {
  // Contas criadas via Google já tiveram o e-mail verificado pelo provedor e
  // não possuem CPF no primeiro acesso. Vendedores continuam podendo informar
  // esse dado posteriormente quando a regra de negócio exigir.
  await database.query('ALTER TABLE users ALTER COLUMN cpf DROP NOT NULL');
  await database.query('ALTER TABLE listings ADD COLUMN IF NOT EXISTS preco_anterior NUMERIC(10, 2)');
  await database.query("UPDATE notifications SET lida = TRUE WHERE tipo = 'sistema' AND titulo = 'Nova solicitação de plano'");

  await database.query(`CREATE TABLE IF NOT EXISTS site_visits (
    id BIGSERIAL PRIMARY KEY,
    visitor_id VARCHAR(80) NOT NULL,
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(visitor_id, visit_date)
  )`);

  await database.query(`CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash CHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`);

  await database.query(`CREATE TABLE IF NOT EXISTS app_settings (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  await database.query(`CREATE TABLE IF NOT EXISTS plan_payment_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id INTEGER NOT NULL REFERENCES plans(id),
    listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pendente'
      CHECK (status IN ('pendente', 'aprovado', 'recusado')),
    analisado_por UUID REFERENCES users(id) ON DELETE SET NULL,
    motivo_recusa TEXT,
    analisado_em TIMESTAMPTZ,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await database.query('ALTER TABLE plan_payment_requests ALTER COLUMN listing_id DROP NOT NULL');
  await database.query(`CREATE INDEX IF NOT EXISTS idx_plan_payment_requests_status
    ON plan_payment_requests(status, criado_em ASC)`);
  await database.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_plan_payment_requests_pending_listing
    ON plan_payment_requests(listing_id) WHERE status = 'pendente'`);

  await database.query(`CREATE TABLE IF NOT EXISTS plan_interests (
    id BIGSERIAL PRIMARY KEY,
    plan_id INTEGER NOT NULL REFERENCES plans(id),
    usuario_id UUID REFERENCES users(id) ON DELETE SET NULL,
    ip VARCHAR(45),
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await database.query(`CREATE INDEX IF NOT EXISTS idx_plan_interests_plan
    ON plan_interests(plan_id, "createdAt" DESC)`);
  await database.query(`CREATE INDEX IF NOT EXISTS idx_plan_interests_usuario
    ON plan_interests(usuario_id)`);

  // A conta administrativa é mantida fora do código-fonte: e-mail e senha
  // vêm exclusivamente do .env. A operação é idempotente e também promove
  // uma conta já existente com esse e-mail.
  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    const revisionResult = await database.query(
      "SELECT value FROM app_settings WHERE key = 'admin_password_revision'"
    );
    const shouldUpdatePassword = revisionResult.rows[0]?.value !== env.ADMIN_PASSWORD_REVISION;
    const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
    await database.query(
      `INSERT INTO users (
        email, cpf, nome, telefone, cidade, senha_hash, tipo_vendedor,
        reputacao_media, total_vendas, banido, admin, email_verificado
      ) VALUES ($1, NULL, 'Administrador Rolist', NULL, NULL, $2, 'administrador', 0, 0, FALSE, TRUE, TRUE)
      ON CONFLICT (email) DO UPDATE SET
        senha_hash = CASE WHEN $3 THEN EXCLUDED.senha_hash ELSE users.senha_hash END,
        admin = TRUE,
        banido = FALSE,
        email_verificado = TRUE,
        tipo_vendedor = 'administrador'`,
      [env.ADMIN_EMAIL.trim().toLowerCase(), passwordHash, shouldUpdatePassword]
    );
    if (shouldUpdatePassword) {
      await database.query(
        `INSERT INTO app_settings (key, value) VALUES ('admin_password_revision', $1)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [env.ADMIN_PASSWORD_REVISION]
      );
    }
  }
};
