-- =====================================================================
-- ROLIST MARKETPLACE — SCHEMA DO BANCO DE DADOS
-- PostgreSQL 14+
--
-- Como rodar no pgAdmin:
--   1. Crie o banco "cybert" (Databases > Create > Database...)
--   2. Clique com o botão direito em "cybert" > Query Tool
--   3. Cole este arquivo inteiro e execute (F5)
--
-- Este arquivo é idempotente: pode rodar de novo sem quebrar nada
-- (tudo usa IF NOT EXISTS / DROP ... IF EXISTS onde faz sentido).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto"; -- gen_random_uuid()

-- =====================================================================
-- 1. TIPOS ENUMERADOS
-- Usar ENUM em vez de VARCHAR livre evita status inválido chegando no
-- banco (ex: "aprovadoo") e deixa o pgAdmin/DBeaver autocompletar os
-- valores válidos na hora de editar uma linha manualmente.
-- =====================================================================

DO $$ BEGIN
  CREATE TYPE listing_status AS ENUM (
    'pendente_aprovacao', 'ativo', 'rejeitado', 'pausado', 'vendido', 'removido'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE listing_condition AS ENUM ('novo', 'seminovo', 'usado', 'para_pecas');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE subscription_status AS ENUM ('ativa', 'expirada', 'cancelada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE sale_status AS ENUM ('pendente', 'concluida', 'cancelada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE report_target AS ENUM ('anuncio', 'usuario', 'mensagem');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE report_status AS ENUM ('pendente', 'em_analise', 'resolvido', 'arquivado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE notification_type AS ENUM (
    'anuncio_aprovado', 'anuncio_rejeitado', 'nova_mensagem',
    'destaque_ativado', 'destaque_expirando', 'nova_avaliacao', 'sistema'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =====================================================================
-- 2. FUNÇÃO UTILITÁRIA: manter "atualizado_em" sempre em dia
-- =====================================================================

CREATE OR REPLACE FUNCTION set_atualizado_em()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================================
-- 3. USUÁRIOS
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  cpf VARCHAR(11) UNIQUE,
  nome VARCHAR(255) NOT NULL,
  telefone VARCHAR(20),
  cidade VARCHAR(120),
  senha_hash VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(500),
  tipo_vendedor VARCHAR(50) DEFAULT 'comum',
  reputacao_media NUMERIC(3, 2) DEFAULT 0 CHECK (reputacao_media BETWEEN 0 AND 5),
  total_avaliacoes INTEGER DEFAULT 0,
  total_vendas INTEGER DEFAULT 0,
  banido BOOLEAN DEFAULT FALSE,
  motivo_banimento TEXT,
  admin BOOLEAN DEFAULT FALSE,
  email_verificado BOOLEAN DEFAULT FALSE,
  ultimo_login_em TIMESTAMPTZ,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_users_updated ON users;
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_banido ON users(banido) WHERE banido = TRUE;

CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- 4. CATEGORIAS E MARCAS
-- categorias com parent_id: permite subcategorias (ex: "Placas de Vídeo"
-- > "NVIDIA RTX 40xx") sem precisar migrar o schema depois.
-- =====================================================================

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  nome VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  icone VARCHAR(50),
  descricao TEXT,
  ordem INTEGER DEFAULT 0,
  ativa BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS brands (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL UNIQUE,
  logo_url VARCHAR(500),
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- 5. ANÚNCIOS (LISTINGS)
-- =====================================================================

CREATE TABLE IF NOT EXISTS listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  categoria_id INTEGER NOT NULL REFERENCES categories(id),
  brand_id INTEGER NOT NULL REFERENCES brands(id),
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT NOT NULL,
  preco NUMERIC(10, 2) NOT NULL CHECK (preco > 0),
  preco_anterior NUMERIC(10, 2),
  condicao listing_condition,
  localizacao VARCHAR(255),
  status listing_status NOT NULL DEFAULT 'pendente_aprovacao',
  motivo_rejeicao TEXT,
  destacado BOOLEAN DEFAULT FALSE,
  destaque_expira_em TIMESTAMPTZ,
  visualizacoes INTEGER DEFAULT 0,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_listings_updated ON listings;
CREATE TRIGGER trg_listings_updated BEFORE UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();

CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_categoria ON listings(categoria_id);
CREATE INDEX IF NOT EXISTS idx_listings_brand ON listings(brand_id);
CREATE INDEX IF NOT EXISTS idx_listings_vendedor ON listings(vendedor_id);
CREATE INDEX IF NOT EXISTS idx_listings_busca_ativa
  ON listings(status, destacado DESC, criado_em DESC)
  WHERE status = 'ativo';
-- índice pra busca por texto no título (usado em "buscar por produto")
CREATE INDEX IF NOT EXISTS idx_listings_titulo_trgm ON listings USING GIN (to_tsvector('portuguese', titulo));

CREATE TABLE IF NOT EXISTS listing_images (
  id SERIAL PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  url_imagem VARCHAR(500) NOT NULL,
  ordem INTEGER DEFAULT 0,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_listing_images_listing ON listing_images(listing_id);

CREATE TABLE IF NOT EXISTS listing_attributes (
  id SERIAL PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  chave VARCHAR(255) NOT NULL,
  valor VARCHAR(500),
  criado_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_listing_attributes_listing ON listing_attributes(listing_id);

CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (usuario_id, listing_id)
);

-- =====================================================================
-- 6. CHAT (conversas e mensagens entre comprador e vendedor)
-- Uma conversa é única por par (comprador, vendedor, anúncio) — assim
-- reabrir o chat sobre o mesmo produto continua na mesma thread.
-- =====================================================================

CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES listings(id) ON DELETE SET NULL,
  comprador_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vendedor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ultima_mensagem_em TIMESTAMPTZ DEFAULT NOW(),
  arquivada_comprador BOOLEAN DEFAULT FALSE,
  arquivada_vendedor BOOLEAN DEFAULT FALSE,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  CHECK (comprador_id <> vendedor_id),
  UNIQUE (listing_id, comprador_id, vendedor_id)
);

CREATE INDEX IF NOT EXISTS idx_conversations_comprador ON conversations(comprador_id, ultima_mensagem_em DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_vendedor ON conversations(vendedor_id, ultima_mensagem_em DESC);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  remetente_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conteudo TEXT NOT NULL,
  anexo_url VARCHAR(500),
  lida BOOLEAN DEFAULT FALSE,
  lida_em TIMESTAMPTZ,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, criado_em);
CREATE INDEX IF NOT EXISTS idx_messages_nao_lidas ON messages(conversation_id) WHERE lida = FALSE;

-- mantém conversations.ultima_mensagem_em em dia sem o backend
-- precisar fazer um segundo UPDATE a cada mensagem enviada
CREATE OR REPLACE FUNCTION atualizar_ultima_mensagem()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations SET ultima_mensagem_em = NEW.criado_em WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_messages_touch_conversation ON messages;
CREATE TRIGGER trg_messages_touch_conversation AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION atualizar_ultima_mensagem();

-- =====================================================================
-- 7. PLANOS DE DESTAQUE, ASSINATURAS E GANHOS
-- =====================================================================

CREATE TABLE IF NOT EXISTS plans (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT,
  preco_reais NUMERIC(10, 2) NOT NULL CHECK (preco_reais >= 0),
  duracao_dias INTEGER NOT NULL CHECK (duracao_dias > 0),
  ativo BOOLEAN DEFAULT TRUE,
  ordem INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  plan_id INTEGER NOT NULL REFERENCES plans(id),
  status subscription_status NOT NULL DEFAULT 'ativa',
  data_expiracao TIMESTAMPTZ NOT NULL,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_listing ON subscriptions(listing_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_vendedor ON subscriptions(vendedor_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_expirando
  ON subscriptions(data_expiracao) WHERE status = 'ativa';

-- Solicitações de plano pagas por link externo e conferidas manualmente pelo admin.
CREATE TABLE IF NOT EXISTS plan_payment_requests (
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
);
CREATE INDEX IF NOT EXISTS idx_plan_payment_requests_status
  ON plan_payment_requests(status, criado_em ASC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_plan_payment_requests_pending_listing
  ON plan_payment_requests(listing_id) WHERE status = 'pendente';

CREATE TABLE IF NOT EXISTS earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo VARCHAR(50) NOT NULL, -- 'plano_destaque', 'comissao_venda', etc.
  usuario_id UUID REFERENCES users(id) ON DELETE SET NULL,
  valor NUMERIC(10, 2) NOT NULL,
  reference_id VARCHAR(255),
  criado_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_earnings_criado ON earnings(criado_em);

CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  vendedor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comprador_id UUID REFERENCES users(id) ON DELETE SET NULL,
  comprador_email VARCHAR(255),
  valor_venda NUMERIC(10, 2) NOT NULL,
  comissao NUMERIC(10, 2) DEFAULT 0,
  valor_liquido NUMERIC(10, 2) GENERATED ALWAYS AS (valor_venda - comissao) STORED,
  status sale_status NOT NULL DEFAULT 'concluida',
  data_venda TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sales_vendedor ON sales(vendedor_id);

-- =====================================================================
-- 8. AVALIAÇÕES (reputação de vendedor, pra tela de perfil)
-- =====================================================================

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID REFERENCES sales(id) ON DELETE SET NULL,
  avaliado_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  autor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nota SMALLINT NOT NULL CHECK (nota BETWEEN 1 AND 5),
  comentario TEXT,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  CHECK (avaliado_id <> autor_id),
  UNIQUE (sale_id, autor_id)
);
CREATE INDEX IF NOT EXISTS idx_reviews_avaliado ON reviews(avaliado_id);

-- recalcula reputacao_media/total_avaliacoes do vendedor a cada
-- avaliação nova — mantém users.reputacao_media sempre correto sem
-- o backend ter que fazer essa conta toda vez
CREATE OR REPLACE FUNCTION recalcular_reputacao()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE users u SET
    reputacao_media = COALESCE((SELECT ROUND(AVG(nota)::numeric, 2) FROM reviews WHERE avaliado_id = NEW.avaliado_id), 0),
    total_avaliacoes = (SELECT COUNT(*) FROM reviews WHERE avaliado_id = NEW.avaliado_id)
  WHERE u.id = NEW.avaliado_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_reviews_recalc ON reviews;
CREATE TRIGGER trg_reviews_recalc AFTER INSERT OR UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION recalcular_reputacao();

-- =====================================================================
-- 9. DENÚNCIAS E MODERAÇÃO (pro painel admin)
-- =====================================================================

CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reportado_por UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  alvo_tipo report_target NOT NULL,
  listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
  usuario_reportado_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
  motivo VARCHAR(100) NOT NULL,
  descricao TEXT,
  status report_status NOT NULL DEFAULT 'pendente',
  resolvido_por UUID REFERENCES users(id) ON DELETE SET NULL,
  resolvido_em TIMESTAMPTZ,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);

-- log de toda ação de moderação/admin — essencial pra auditoria
-- ("quem aprovou/rejeitou/baniu o quê e quando")
CREATE TABLE IF NOT EXISTS admin_action_logs (
  id BIGSERIAL PRIMARY KEY,
  admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  acao VARCHAR(100) NOT NULL, -- ex: 'aprovar_anuncio', 'banir_usuario'
  entidade VARCHAR(50) NOT NULL, -- ex: 'listing', 'user', 'report'
  entidade_id VARCHAR(255),
  detalhes JSONB,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin ON admin_action_logs(admin_id, criado_em DESC);

-- =====================================================================
-- 10. NOTIFICAÇÕES E RECUPERAÇÃO DE SENHA
-- =====================================================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tipo notification_type NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  mensagem TEXT,
  referencia_id VARCHAR(255),
  lida BOOLEAN DEFAULT FALSE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_usuario ON notifications(usuario_id, lida, criado_em DESC);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expira_em TIMESTAMPTZ NOT NULL,
  usado BOOLEAN DEFAULT FALSE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reset_tokens_usuario ON password_reset_tokens(usuario_id);

-- Métricas anônimas: uma visita por sessão/navegador ao dia, sem IP.
CREATE TABLE IF NOT EXISTS site_visits (
  id BIGSERIAL PRIMARY KEY,
  visitor_id VARCHAR(80) NOT NULL,
  visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(visitor_id, visit_date)
);

-- =====================================================================
-- 11. VIEW DE APOIO PRO DASHBOARD DO ADMIN
-- =====================================================================

CREATE OR REPLACE VIEW admin_dashboard_stats AS
SELECT
  (SELECT COUNT(*) FROM users WHERE banido = FALSE) AS usuarios_ativos,
  (SELECT COUNT(*) FROM listings WHERE status = 'ativo') AS anuncios_ativos,
  (SELECT COUNT(*) FROM listings WHERE status = 'pendente_aprovacao') AS anuncios_pendentes,
  (SELECT COUNT(*) FROM reports WHERE status = 'pendente') AS denuncias_pendentes,
  (SELECT COALESCE(SUM(valor), 0) FROM earnings WHERE criado_em >= date_trunc('month', NOW())) AS receita_mes_atual,
  (SELECT COUNT(*) FROM sales WHERE data_venda >= date_trunc('month', NOW())) AS vendas_mes_atual;

-- =====================================================================
-- 12. DADOS INICIAIS (seed)
-- =====================================================================

INSERT INTO categories (nome, slug, icone, descricao, ordem) VALUES
  ('Processadores', 'processadores', 'cpu', 'CPUs e processadores', 1),
  ('Placas de Vídeo', 'placas-de-video', 'gpu', 'GPUs e placas gráficas', 2),
  ('Memória RAM', 'memoria-ram', 'memory-stick', 'Módulos de memória RAM', 3),
  ('SSDs e HDDs', 'armazenamento', 'hard-drive', 'Discos rígidos e SSDs', 4),
  ('Placas-mãe', 'placas-mae', 'circuit-board', 'Motherboards', 5),
  ('Fontes', 'fontes', 'plug-zap', 'Fontes de alimentação', 6),
  ('Periféricos', 'perifericos', 'mouse', 'Mouse, teclados e outros periféricos', 7),
  ('Notebooks', 'notebooks', 'laptop', 'Notebooks novos e usados', 8),
  ('Gabinetes', 'gabinetes', 'server', 'Gabinetes e cooling', 9)
  ,('Monitores', 'monitores', 'monitor', 'Monitores e telas', 10)
  ,('Cabos', 'cabos', 'cable', 'Cabos e adaptadores', 11)
  ,('Teclados', 'teclados', 'keyboard', 'Teclados para computador', 12)
  ,('Mouses', 'mouses', 'mouse', 'Mouses e mousepads', 13)
  ,('Headsets', 'headsets', 'headphones', 'Áudio, headsets e microfones', 14)
  ,('Coolers', 'coolers', 'fan', 'Coolers a ar e water coolers', 15)
  ,('Ventoinhas', 'ventoinhas', 'fan', 'Fans e ventoinhas para gabinete', 16)
  ,('PCs completos', 'pcs-completos', 'computer', 'Computadores montados e workstations', 17)
  ,('Webcams', 'webcams', 'camera', 'Webcams e câmeras para computador', 18)
  ,('Redes e conectividade', 'redes-e-conectividade', 'network', 'Roteadores, switches e adaptadores de rede', 19)
  ,('Impressoras', 'impressoras', 'printer', 'Impressoras, scanners e suprimentos', 20)
  ,('Acessórios', 'acessorios', 'usb', 'Acessórios de informática', 21)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO brands (nome) VALUES
  ('Intel'), ('AMD'), ('NVIDIA'), ('Kingston'), ('Corsair'), ('ASUS'),
  ('Gigabyte'), ('MSI'), ('Samsung'), ('WD'), ('Seagate'), ('Razer'),
  ('Logitech'), ('SteelSeries'), ('Apple'), ('Lenovo'), ('Dell'), ('Acer')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO plans (nome, descricao, preco_reais, duracao_dias, ativo, ordem) VALUES
  ('Gold', 'Destaque do anúncio por 7 dias e maior visibilidade no catálogo.', 8.99, 7, TRUE, 1),
  ('Diamond', 'Prioridade superior ao Gold, destaque premium e maior alcance.', 18.99, 30, TRUE, 2),
  ('Platinum', 'Máxima exposição por 90 dias, prioridade em toda a busca.', 39.99, 90, TRUE, 3)
ON CONFLICT DO NOTHING;
