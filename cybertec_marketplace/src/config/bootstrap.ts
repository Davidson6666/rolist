import database from './database';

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
};
