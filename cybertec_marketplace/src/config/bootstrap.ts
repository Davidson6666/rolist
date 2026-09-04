import database from './database';
import { env } from './env';
import { hashPassword } from '../utils/hash';

/** Executado uma vez na inicialização, evitando DDL concorrente nas requisições. */
export const initializeDatabase = async () => {
  // Contas criadas via Google já tiveram o e-mail verificado pelo provedor e
  // não possuem CPF no primeiro acesso. Vendedores continuam podendo informar
  // esse dado posteriormente quando a regra de negócio exigir.
  await database.query('ALTER TABLE users ALTER COLUMN cpf DROP NOT NULL');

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

  // A conta administrativa é mantida fora do código-fonte: e-mail e senha
  // vêm exclusivamente do .env. A operação é idempotente e também promove
  // uma conta já existente com esse e-mail.
  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
    await database.query(
      `INSERT INTO users (
        email, cpf, nome, telefone, cidade, senha_hash, tipo_vendedor,
        reputacao_media, total_vendas, banido, admin, email_verificado
      ) VALUES ($1, NULL, 'Administrador Rolist', NULL, NULL, $2, 'administrador', 0, 0, FALSE, TRUE, TRUE)
      ON CONFLICT (email) DO UPDATE SET
        admin = TRUE,
        banido = FALSE,
        email_verificado = TRUE,
        tipo_vendedor = 'administrador'`,
      [env.ADMIN_EMAIL.trim().toLowerCase(), passwordHash]
    );
  }
};
