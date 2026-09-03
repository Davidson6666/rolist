# Documentação Completa da API Rolist Marketplace

## Base URL
```
http://localhost:3000/api
```

---

## 🔐 Autenticação

Todos os endpoints protegidos requerem o header:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 👤 Autenticação (AUTH)

### POST /auth/register
Registrar novo usuário

**Body:**
```json
{
  "email": "usuario@example.com",
  "cpf": "12345678901",
  "nome": "João Silva",
  "telefone": "11999999999",
  "senha": "senhaSegura123"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "email": "usuario@example.com",
  "nome": "João Silva"
}
```

**Errors:**
- 400: Email já cadastrado
- 400: CPF já cadastrado
- 400: Erro ao registrar usuário

---

### POST /auth/login
Fazer login e obter token JWT

**Body:**
```json
{
  "email": "usuario@example.com",
  "senha": "senhaSegura123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "nome": "João Silva",
    "email": "usuario@example.com"
  }
}
```

**Errors:**
- 401: Email ou senha incorretos
- 500: Erro ao fazer login

---

## 📦 Anúncios (LISTINGS)

### GET /listings
Listar anúncios com filtros opcionais

**Query Parameters:**
```
page=1
categoria_id=2
brand_id=3
preco_min=100
preco_max=5000
condicao=seminovo
localizacao=São Paulo
```

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "vendedor_id": "uuid",
      "titulo": "RTX 3060 Ti",
      "preco": 2500,
      "status": "ativo",
      "destacado": true,
      "criado_em": "2024-01-01T10:00:00Z"
    }
  ],
  "page": 1,
  "total": 42
}
```

---

### GET /listings/:id
Obter detalhes de um anúncio específico

**Response (200):**
```json
{
  "listing": {
    "id": "uuid",
    "vendedor_id": "uuid",
    "titulo": "RTX 3060 Ti Como Nova",
    "descricao": "Placa de vídeo em perfeito estado...",
    "preco": 2500,
    "condicao": "seminovo",
    "categoria_id": 2,
    "brand_id": 3,
    "status": "ativo",
    "destacado": true,
    "criado_em": "2024-01-01T10:00:00Z"
  },
  "fotos": [
    "https://example.com/foto1.jpg",
    "https://example.com/foto2.jpg"
  ],
  "specs": [
    {
      "chave": "VRAM",
      "valor": "8GB GDDR6"
    },
    {
      "chave": "Arquitetura",
      "valor": "Ampere"
    }
  ]
}
```

**Errors:**
- 404: Anúncio não encontrado

---

### POST /listings
Criar novo anúncio (requer autenticação)

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "titulo": "RTX 3060 Ti Como Nova",
  "descricao": "Placa de vídeo em perfeito estado, sem uso intensivo",
  "preco": 2500.00,
  "condicao": "seminovo",
  "categoria_id": 2,
  "brand_id": 3,
  "localizacao": "São Paulo - SP"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "mensagem": "Anúncio criado, aguardando aprovação"
}
```

**Errors:**
- 400: Título deve ter entre 10 e 200 caracteres
- 400: Descrição deve ter entre 20 e 5000 caracteres
- 400: Preço deve ser maior que 0
- 400: Categoria não encontrada
- 400: Marca não encontrada

---

### PUT /listings/:id
Atualizar anúncio (requer autenticação e ser o vendedor)

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "titulo": "RTX 3060 Ti - Novo Preço",
  "preco": 2300.00
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "titulo": "RTX 3060 Ti - Novo Preço",
  "preco": 2300.00
}
```

**Errors:**
- 404: Anúncio não encontrado ou não autorizado

---

### DELETE /listings/:id
Deletar anúncio (requer autenticação e ser o vendedor)

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Anúncio deletado com sucesso"
}
```

**Errors:**
- 404: Anúncio não encontrado ou não autorizado

---

## 💰 Planos (PLANS)

### GET /plans
Listar planos de destaque disponíveis

**Response (200):**
```json
[
  {
    "id": 1,
    "nome": "Destaque 7 dias",
    "preco_reais": 19.90,
    "duracao_dias": 7
  },
  {
    "id": 2,
    "nome": "Destaque 30 dias",
    "preco_reais": 49.90,
    "duracao_dias": 30
  },
  {
    "id": 3,
    "nome": "Destaque 90 dias",
    "preco_reais": 99.90,
    "duracao_dias": 90
  }
]
```

---

## 🛒 Checkout (CHECKOUT)

### POST /checkout/plan
Criar sessão de checkout para plano de destaque (requer autenticação)

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "plan_id": 1,
  "listing_id": "uuid-do-anuncio"
}
```

**Response (200):**
```json
{
  "url": "https://checkout.stripe.com/pay/cs_xxx"
}
```

**Errors:**
- 400: plan_id e listing_id são obrigatórios
- 400: Anúncio não encontrado ou não autorizado
- 400: Erro ao criar checkout

---

### POST /checkout/webhook
Webhook para confirmar pagamento no Stripe

**Headers:**
```
Stripe-Signature: t=timestamp,v1=signature
```

**Body:** Raw Stripe event

**Response (200):**
```json
{
  "received": true
}
```

---

## 🤖 IA - Análise de Fotos (AI)

### POST /ai/analyze
Analisar foto de produto com Google Gemini

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "imageUrl": "base64-encoded-image-or-url"
}
```

**Response (200):**
```json
{
  "brand": "NVIDIA",
  "model": "RTX 3060 Ti",
  "specifications": "8GB GDDR6, 256-bit, Arquitetura Ampere",
  "condition": "seminovo"
}
```

**Errors:**
- 400: imageUrl é obrigatório
- 400: Não consegui analisar

---

## 🎯 Admin (ADMIN)

Todos os endpoints admin requerem autenticação e usuário com permissão admin.

### PUT /admin/listings/:listing_id/approve
Aprovar anúncio pendente

**Headers:**
```
Authorization: Bearer <token-admin>
```

**Response (200):**
```json
{
  "success": true
}
```

**Errors:**
- 403: Não autorizado
- 400: Erro ao aprovar anúncio

---

### PUT /admin/listings/:listing_id/reject
Rejeitar anúncio pendente

**Headers:**
```
Authorization: Bearer <token-admin>
```

**Body:**
```json
{
  "motivo": "Violação de política do marketplace"
}
```

**Response (200):**
```json
{
  "success": true
}
```

**Errors:**
- 403: Não autorizado
- 400: Erro ao rejeitar anúncio

---

### GET /admin/stats
Obter estatísticas do marketplace

**Headers:**
```
Authorization: Bearer <token-admin>
```

**Response (200):**
```json
{
  "anuncios_ativos": 156,
  "anuncios_pendentes": 23,
  "usuarios_ativos": 342,
  "total_vendas": 1203,
  "comissao_total": 6015.00,
  "lucro_planos": 12500.00
}
```

**Errors:**
- 403: Não autorizado
- 500: Erro ao buscar estatísticas

---

### GET /admin/listings/pending
Lista anúncios aguardando aprovação (com dados do vendedor)

### GET /admin/users?busca=&banido=&page=
Lista usuários com busca opcional por nome/e-mail e filtro de banidos

### PUT /admin/users/:userId/ban
Bane um usuário. Body: `{ "motivo": "..." }` (opcional)

### PUT /admin/users/:userId/unban
Remove o banimento de um usuário

### GET /admin/reports?status=pendente
Lista denúncias, com filtro opcional de status

### PUT /admin/reports/:reportId
Atualiza o status de uma denúncia. Body: `{ "status": "em_analise" | "resolvido" | "arquivado" }`

Todas as ações acima ficam registradas em `admin_action_logs` (auditoria).

---

## 💬 Chat (`/api/chat`)

Todos os endpoints requerem autenticação.

### POST /chat/conversations
Inicia (ou retoma) uma conversa com um vendedor e já envia a primeira mensagem.
```json
{
  "listing_id": "uuid-do-anuncio (opcional)",
  "vendedor_id": "uuid-do-vendedor",
  "mensagem": "Ainda tá disponível?"
}
```

### GET /chat/conversations
Lista as conversas do usuário logado (como comprador ou vendedor), com última mensagem e contagem de não lidas.

### GET /chat/conversations/:conversationId/messages
Retorna todas as mensagens da conversa e marca como lidas as que não são do usuário logado.

### POST /chat/conversations/:conversationId/messages
Envia uma mensagem na conversa. Body: `{ "conteudo": "...", "anexo_url": "... (opcional)" }`

---

## ❤️ Favoritos (`/api/favorites`)

Todos os endpoints requerem autenticação.

- `GET /favorites` — lista os anúncios favoritados pelo usuário
- `POST /favorites/:listingId` — favorita um anúncio
- `DELETE /favorites/:listingId` — desfavorita

---

## ⭐ Avaliações (`/api/reviews`)

- `GET /reviews/user/:userId` — lista avaliações recebidas por um usuário (público)
- `POST /reviews` — cria uma avaliação (autenticado). Body:
```json
{
  "sale_id": "uuid-da-venda (opcional)",
  "avaliado_id": "uuid-do-vendedor",
  "nota": 5,
  "comentario": "Produto exatamente como descrito"
}
```
Isso atualiza `users.reputacao_media` automaticamente via trigger no banco.

---

## 🚩 Denúncias (`/api/reports`)

- `POST /reports` — cria uma denúncia (autenticado). Body:
```json
{
  "alvo_tipo": "anuncio",
  "listing_id": "uuid-do-anuncio",
  "motivo": "Produto falsificado",
  "descricao": "..."
}
```
`alvo_tipo` pode ser `"anuncio"`, `"usuario"` ou `"mensagem"` — o campo de id correspondente (`listing_id` / `usuario_reportado_id` / `message_id`) é obrigatório conforme o tipo. A moderação acontece pelos endpoints de `/admin/reports`.

---

## 🔔 Notificações (`/api/notifications`)

Todos os endpoints requerem autenticação.

- `GET /notifications` — últimas 50 notificações do usuário
- `PUT /notifications/:id/read` — marca uma como lida
- `PUT /notifications/read-all` — marca todas como lidas

São criadas automaticamente pelo backend em: nova mensagem de chat, anúncio aprovado/rejeitado e nova avaliação recebida.

---

## 📋 Status de Anúncios

- `pendente_aprovacao` - Esperando aprovação do admin
- `ativo` - Publicado e visível
- `vendido` - Marcado como vendido
- `rejeitado` - Rejeitado pelo admin
- `inativo` - Desativado pelo vendedor

---

## 💳 Tipos de Ganho (Earnings)

- `plano_destaque` - Ganho de venda de plano de destaque
- `comissao_venda` - Comissão sobre venda (5%)

---

## ⚠️ Status HTTP Comuns

- `200` OK - Sucesso
- `201` Created - Recurso criado
- `400` Bad Request - Erro na requisição
- `401` Unauthorized - Sem autenticação
- `403` Forbidden - Sem permissão
- `404` Not Found - Recurso não encontrado
- `500` Internal Server Error - Erro do servidor

---

## 🔄 Fluxo Completo: Criar e Vender Anúncio

1. **Registrar usuário** → POST /auth/register
2. **Fazer login** → POST /auth/login (obter token)
3. **Criar anúncio** → POST /listings (com token)
4. **Admin aprova** → PUT /admin/listings/:id/approve (com token admin)
5. **Cliente compra plano destaque** → POST /checkout/plan (com token)
6. **Stripe confirma** → POST /checkout/webhook (sem token)
7. **Anúncio marcado como destaque** → Automático
8. **Marcar como vendido** → Adicionar endpoint futuramente

---

## 🔗 Recursos Relacionados

- [Documentação Stripe](https://stripe.com/docs)
- [Google Generative AI](https://ai.google.dev/)
- [JWT.io](https://jwt.io/)
- [Express.js](https://expressjs.com/)
