// Status de anúncios
export const LISTING_STATUS = {
  PENDING_APPROVAL: 'pendente_aprovacao',
  ACTIVE: 'ativo',
  SOLD: 'vendido',
  REJECTED: 'rejeitado',
  INACTIVE: 'inativo',
} as const;

// Status de subscrição
export const SUBSCRIPTION_STATUS = {
  ACTIVE: 'ativa',
  EXPIRED: 'expirada',
  CANCELLED: 'cancelada',
} as const;

// Status de vendas
export const SALE_STATUS = {
  SOLD: 'vendido',
  PENDING: 'pendente',
  CANCELLED: 'cancelada',
} as const;

// Tipos de ganho
export const EARNING_TYPE = {
  PLAN: 'plano_destaque',
  COMMISSION: 'comissao_venda',
} as const;

// Condições de produtos
export const PRODUCT_CONDITION = {
  NEW: 'novo',
  SEMI_NEW: 'seminovo',
  USED: 'usado',
  FOR_PARTS: 'para_pecas',
} as const;

// Limites de validação
export const VALIDATION = {
  TITLE_MIN: 10,
  TITLE_MAX: 200,
  DESCRIPTION_MIN: 20,
  DESCRIPTION_MAX: 5000,
  MIN_PRICE: 0,
  COMMISSION_RATE: 0.05, // 5%
  PAGINATION_LIMIT: 20,
} as const;

// Mensagens de erro comuns
export const ERROR_MESSAGES = {
  INVALID_TITLE: `Título deve ter entre ${VALIDATION.TITLE_MIN} e ${VALIDATION.TITLE_MAX} caracteres`,
  INVALID_DESCRIPTION: `Descrição deve ter entre ${VALIDATION.DESCRIPTION_MIN} e ${VALIDATION.DESCRIPTION_MAX} caracteres`,
  INVALID_PRICE: 'Preço deve ser maior que 0',
  CATEGORY_NOT_FOUND: 'Categoria não encontrada',
  BRAND_NOT_FOUND: 'Marca não encontrada',
  LISTING_NOT_FOUND: 'Anúncio não encontrado',
  UNAUTHORIZED: 'Não autorizado',
  INVALID_TOKEN: 'Token inválido',
  EMAIL_EXISTS: 'Email já cadastrado',
  CPF_EXISTS: 'CPF já cadastrado',
  INVALID_CREDENTIALS: 'Email ou senha incorretos',
  ADMIN_ONLY: 'Apenas administradores podem acessar este recurso',
  INTERNAL_ERROR: 'Erro interno do servidor',
} as const;

// Mensagens de sucesso
export const SUCCESS_MESSAGES = {
  LISTING_CREATED: 'Anúncio criado, aguardando aprovação',
  LISTING_APPROVED: 'Anúncio aprovado com sucesso',
  LISTING_REJECTED: 'Anúncio rejeitado',
  LISTING_SOLD: 'Anúncio marcado como vendido',
  LISTING_DELETED: 'Anúncio deletado com sucesso',
  USER_REGISTERED: 'Usuário registrado com sucesso',
  LOGIN_SUCCESS: 'Login realizado com sucesso',
} as const;

// Duração de tokens
export const TOKEN_DURATION = '7d'; // JWT expires in 7 days

// Stripe
export const STRIPE = {
  CURRENCY: 'brl',
  // Multiply by 100 because Stripe uses cents
  AMOUNT_MULTIPLIER: 100,
} as const;

// Paginação
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// Rotas
export const ROUTES = {
  HEALTH: '/health',
  AUTH_REGISTER: '/api/auth/register',
  AUTH_LOGIN: '/api/auth/login',
  LISTINGS: '/api/listings',
  PLANS: '/api/plans',
  CHECKOUT: '/api/checkout',
  ADMIN: '/api/admin',
  AI: '/api/ai',
} as const;

// Webhooks Stripe
export const STRIPE_EVENTS = {
  SESSION_COMPLETED: 'checkout.session.completed',
  PAYMENT_INTENT_SUCCEEDED: 'payment_intent.succeeded',
  PAYMENT_INTENT_PAYMENT_FAILED: 'payment_intent.payment_failed',
} as const;
