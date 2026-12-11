<div align="center">

<img src="cybertec_marketplace/frontend/public/rolist-logo.png" alt="Rolist" width="140" />

# Rolist Marketplace

**Marketplace de tecnologia para comprar e vender hardware, com anúncios assistidos por IA, chat entre usuários e planos pagos.**

![React](https://img.shields.io/badge/React-18-0a5fe0?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0a5fe0?style=flat-square&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-2a9d16?style=flat-square&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-0a1630?style=flat-square&logo=postgresql&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalável-2a9d16?style=flat-square)

</div>

---

## Sobre

O Rolist é um marketplace focado em tecnologia. Qualquer pessoa pode anunciar um produto com fotos, conversar com compradores e acompanhar suas vendas. O vendedor tira a foto, e a IA sugere título, categoria e descrição para agilizar o anúncio.

O app é mobile-first e instalável como PWA, com visual claro e editorial baseado na paleta da logo (azul, verde e navy).

## Funcionalidades

- **Anúncios**: criação e edição com várias fotos, câmera integrada no celular, validação de tamanho mínimo (500×500px) e carrossel de imagens
- **Assistente de IA**: análise de título e foto com Google Gemini para sugerir categoria e dados do produto
- **Busca e filtros**: categorias em ordem alfabética, faixa de categorias e esqueleto de carregamento
- **Autenticação**: cadastro com verificação por e-mail, login com senha (JWT) e login com Google (OAuth 2.0)
- **Chat**: conversa entre comprador e vendedor, com notificações por e-mail e WhatsApp
- **Favoritos, avaliações e denúncias**
- **Vendas**: marcação de anúncio como vendido e painel de anúncios do usuário
- **Planos e pagamentos**: checkout com Stripe e pagamento por Pix (copia e cola e QR Code)
- **Painel administrativo**: moderação de anúncios pendentes, planos e relatórios
- **Segurança**: rate limit, validação com Zod, senhas com bcrypt e CORS configurável

## Tecnologias

### Frontend

| Tecnologia | Uso |
|---|---|
| React 18 + TypeScript | Interface e tipagem |
| Vite | Build e dev server |
| React Router | Navegação entre páginas |
| Tailwind CSS + CSS próprio | Estilos, com tokens de cor em `:root` |
| Framer Motion | Animações |
| Lucide | Ícones |
| Vite PWA Plugin | Service worker e instalação como app |

### Backend

| Tecnologia | Uso |
|---|---|
| Node.js + Express (TypeScript) | API REST |
| PostgreSQL (`pg`) | Banco de dados |
| JWT + bcryptjs | Autenticação e hash de senhas |
| Google OAuth 2.0 | Login com Google |
| Zod | Validação de entrada |
| Google Gemini | Análise de texto e foto dos anúncios |
| Stripe | Pagamentos de planos |
| Cloudinary | Armazenamento das fotos |
| AWS SES / Nodemailer | E-mails transacionais |
| Twilio | Avisos por WhatsApp |
| Docker Compose | Banco local |

## Estrutura

```
rolist/
├── CLAUDE.md                     # Guidelines do projeto
└── cybertec_marketplace/
    ├── src/                      # Backend
    │   ├── controllers/          # Regras de cada rota
    │   ├── routes/               # Endpoints /api/*
    │   ├── services/             # Gemini, Stripe, e-mail, WhatsApp
    │   ├── repositories/         # Queries no PostgreSQL
    │   ├── middlewares/          # Auth, admin e rate limit
    │   └── config/               # Banco, e-mail e variáveis de ambiente
    ├── frontend/                 # React + Vite
    │   └── src/
    │       ├── pages/            # Home, detalhe, login, planos...
    │       ├── components/       # Cards, carrossel, header, ícones
    │       ├── context/          # AuthProvider
    │       └── services/         # Cliente da API
    ├── database.sql              # Schema inicial
    └── docker-compose.yml        # PostgreSQL + pgAdmin
```

## Como rodar

**Pré-requisitos:** Node.js 18+, PostgreSQL 14+ (ou Docker).

```bash
git clone https://github.com/Davidson6666/rolist.git
cd rolist/cybertec_marketplace
```

### 1. Banco de dados

```bash
docker compose up -d postgres
```

### 2. Backend

```bash
cp .env.example .env
npm install
npm run dev
```

Edite o `.env` com as credenciais do banco, o `JWT_SECRET` e as chaves dos serviços que for usar. A API sobe na porta definida em `PORT`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

### Variáveis de ambiente

| Grupo | Variáveis |
|---|---|
| Servidor | `NODE_ENV`, `PORT`, `CORS_ORIGIN` |
| Banco | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL` |
| Auth | `JWT_SECRET`, `JWT_ISSUER`, `JWT_AUDIENCE`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` |
| IA | `GOOGLE_GEMINI_API_KEY` |
| Pagamentos | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Imagens | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| E-mail | `AWS_SES_*` |
| WhatsApp | `TWILIO_*`, `WHATSAPP_ADMIN_PHONE` |

> Nunca commite o `.env`. Use o `.env.example` como modelo.

## Scripts

| Onde | Comando | O que faz |
|---|---|---|
| Backend | `npm run dev` | Sobe a API com ts-node |
| Backend | `npm run build` | Compila para `dist/` |
| Backend | `npm start` | Roda o build |
| Backend | `npm run typecheck` | Checa tipos |
| Frontend | `npm run dev` | Dev server do Vite |
| Frontend | `npm run build` | Checa tipos e gera o build |
| Frontend | `npm run preview` | Serve o build localmente |

## API

Todas as rotas ficam sob `/api`: `auth`, `listings`, `plans`, `checkout`, `plan-payments`, `chat`, `favorites`, `reviews`, `reports`, `notifications`, `ai`, `uploads`, `analytics`, `sales`, `profile` e `admin`. Detalhes em [`API_DOCUMENTATION.md`](cybertec_marketplace/API_DOCUMENTATION.md).

## Design

Direção clara e editorial, com cores apenas da logo: azul `#0a5fe0`, verde `#2a9d16` e navy `#0a1630`. Títulos em Outfit, texto em Geist. Os tokens ficam no topo do `App.css`.

## Autor

Feito por [Davidson6666](https://github.com/Davidson6666).
