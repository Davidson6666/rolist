# Rolist Marketplace

Aplicação de marketplace para venda de hardware com suporte a autenticação JWT, análise de fotos com Google Gemini, pagamentos com Stripe e painel administrativo.

## 📋 Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

## 🚀 Instalação

### 1. Clonar e instalar dependências

```bash
cd cybertec_marketplace
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo `.env.example` para `.env` e preencha com suas credenciais:

```bash
cp .env.example .env
```

Edite `.env` com:
- Credenciais do PostgreSQL
- JWT_SECRET (uma string longa e segura)
- Chaves da API do Google Gemini
- Chaves da API do Stripe

### 3. Criar banco de dados e tabelas

```bash
# Criar banco de dados
createdb cybertec_marketplace

# Executar script SQL
psql -U postgres -d cybertec_marketplace -f database.sql
```

### 4. Iniciar servidor

```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Produção
npm start
```

O servidor estará disponível em `http://localhost:3000`

## 📚 Estrutura do Projeto

```
src/
├── config/           # Configurações (database, env)
├── models/           # Tipos TypeScript
├── middlewares/      # Express middlewares
├── controllers/      # Lógica das rotas
├── repositories/     # Acesso a dados
├── services/         # Serviços externos (Gemini, Stripe)
├── routes/           # Definição de rotas
├── app.ts           # Setup Express
└── index.ts         # Entry point
```

## 🔌 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Fazer login

### Anúncios
- `GET /api/listings` - Listar anúncios
- `GET /api/listings/:id` - Detalhes do anúncio
- `POST /api/listings` - Criar anúncio (requer autenticação)
- `PUT /api/listings/:id` - Atualizar anúncio (requer autenticação)
- `DELETE /api/listings/:id` - Deletar anúncio (requer autenticação)

### Planos
- `GET /api/plans` - Listar planos de destaque

### Checkout
- `POST /api/checkout/plan` - Criar sessão de checkout (requer autenticação)
- `POST /api/checkout/webhook` - Webhook do Stripe

### Admin
- `PUT /api/admin/listings/:listing_id/approve` - Aprovar anúncio (requer admin)
- `PUT /api/admin/listings/:listing_id/reject` - Rejeitar anúncio (requer admin)
- `GET /api/admin/stats` - Estatísticas (requer admin)

## 🔐 Autenticação

Inclua o token JWT no header de autorização:

```
Authorization: Bearer <seu_token_jwt>
```

## 💡 Exemplos de Requisições

### Registrar usuário

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "cpf": "12345678901",
    "nome": "João Silva",
    "telefone": "11999999999",
    "senha": "senhaSegura123"
  }'
```

### Fazer login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "senha": "senhaSegura123"
  }'
```

### Criar anúncio

```bash
curl -X POST http://localhost:3000/api/listings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "titulo": "RTX 3060 Ti Como Nova",
    "descricao": "Placa de vídeo em perfeito estado...",
    "preco": 2500,
    "condicao": "seminovo",
    "categoria_id": 2,
    "brand_id": 3,
    "localizacao": "São Paulo - SP"
  }'
```

## 📦 Dependências Principais

- **express** - Framework web
- **pg** - Cliente PostgreSQL
- **jsonwebtoken** - Autenticação JWT
- **bcrypt** - Hash de senhas
- **stripe** - Pagamentos
- **@google/generative-ai** - IA (Gemini)
- **zod** - Validação de tipos
- **typescript** - Tipagem estática

## 🛠 Scripts Disponíveis

- `npm run dev` - Iniciar em modo desenvolvimento
- `npm run build` - Compilar TypeScript
- `npm start` - Iniciar aplicação compilada
- `npm run typecheck` - Verificar tipos TypeScript

## 📝 Notas

- O webhook do Stripe requer configuração da URL pública
- Emails são logados no console (implementar SES quando necessário)
- Análise de fotos com Gemini requer API key ativa
- Todos os anúncios começam com status "pendente_aprovacao"

## 🤝 Contribuir

Para melhorias ou bugs, abra uma issue ou pull request.

## 📄 Licença

MIT
