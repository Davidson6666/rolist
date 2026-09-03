# Testes da API Rolist Marketplace

## 🔐 Autenticação

### 1. Registrar novo usuário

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

Response esperado:
```json
{
  "id": "uuid-gerado",
  "email": "usuario@example.com",
  "nome": "João Silva"
}
```

---

### 2. Fazer login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "senha": "senhaSegura123"
  }'
```

Response esperado:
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

**Salve o token para os próximos testes:**
```bash
export TOKEN="seu_token_aqui"
```

---

## 📦 Anúncios (Listings)

### 3. Listar anúncios

```bash
curl http://localhost:3000/api/plans
```

### 4. Listar planos

```bash
curl http://localhost:3000/api/plans
```

Response:
```json
[
  {
    "id": 1,
    "nome": "Destaque 7 dias",
    "preco_reais": 19.90,
    "duracao_dias": 7
  },
  ...
]
```

### 5. Criar anúncio (requer token)

```bash
curl -X POST http://localhost:3000/api/listings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "titulo": "RTX 3060 Ti Como Nova",
    "descricao": "Placa de vídeo em perfeito estado, nunca usada para mineração. Vem com caixa e manual original.",
    "preco": 2500.00,
    "condicao": "seminovo",
    "categoria_id": 2,
    "brand_id": 3,
    "localizacao": "São Paulo - SP"
  }'
```

Response:
```json
{
  "id": "listing-uuid",
  "mensagem": "Anúncio criado, aguardando aprovação"
}
```

**Salve o listing ID:**
```bash
export LISTING_ID="listing-uuid-aqui"
```

### 6. Obter detalhes do anúncio

```bash
curl http://localhost:3000/api/listings/$LISTING_ID
```

### 7. Atualizar anúncio (requer token e ser o vendedor)

```bash
curl -X PUT http://localhost:3000/api/listings/$LISTING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "preco": 2300.00
  }'
```

### 8. Deletar anúncio

```bash
curl -X DELETE http://localhost:3000/api/listings/$LISTING_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

## 💳 Checkout (Stripe)

### 9. Criar sessão de checkout

```bash
curl -X POST http://localhost:3000/api/checkout/plan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "plan_id": 1,
    "listing_id": "'$LISTING_ID'"
  }'
```

Response:
```json
{
  "url": "https://checkout.stripe.com/pay/cs_xxx"
}
```

---

## 🎯 Admin

### 10. Aprovar anúncio (requer token admin)

```bash
curl -X PUT http://localhost:3000/api/admin/listings/$LISTING_ID/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### 11. Rejeitar anúncio

```bash
curl -X PUT http://localhost:3000/api/admin/listings/$LISTING_ID/reject \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "motivo": "Imagens muito pequenas"
  }'
```

### 12. Obter estatísticas

```bash
curl http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

Response:
```json
{
  "anuncios_ativos": 42,
  "anuncios_pendentes": 5,
  "usuarios_ativos": 128,
  "total_vendas": 235,
  "comissao_total": 1175.00,
  "lucro_planos": 2890.00
}
```

---

## 🤖 IA - Análise de Fotos

### 13. Analisar foto de produto

```bash
curl -X POST http://localhost:3000/api/ai/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "imageUrl": "base64_encoded_image_or_url"
  }'
```

Response:
```json
{
  "brand": "NVIDIA",
  "model": "RTX 3060 Ti",
  "specifications": "8GB GDDR6, 256-bit, Ampere",
  "condition": "seminovo"
}
```

---

## 🧪 Teste Completo (Script Bash)

```bash
#!/bin/bash

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000/api"

echo -e "${BLUE}=== Teste Completo da API Cybertec ===${NC}\n"

# 1. Registrar
echo -e "${BLUE}1. Registrando usuário...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test'$(date +%s)'@example.com",
    "cpf": "12345678901",
    "nome": "Teste User",
    "telefone": "11999999999",
    "senha": "senhaSegura123"
  }')

USER_ID=$(echo $REGISTER_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
EMAIL=$(echo $REGISTER_RESPONSE | grep -o '"email":"[^"]*' | cut -d'"' -f4)

echo -e "${GREEN}✓ Usuário criado: $EMAIL${NC}\n"

# 2. Login
echo -e "${BLUE}2. Fazendo login...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "'$EMAIL'",
    "senha": "senhaSegura123"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Login realizado. Token: ${TOKEN:0:20}...${NC}\n"

# 3. Criar anúncio
echo -e "${BLUE}3. Criando anúncio...${NC}"
LISTING_RESPONSE=$(curl -s -X POST $BASE_URL/listings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "titulo": "RTX 3060 Ti Como Nova",
    "descricao": "Placa de vídeo em perfeito estado, nunca foi usada para mineração.",
    "preco": 2500,
    "condicao": "seminovo",
    "categoria_id": 2,
    "brand_id": 3,
    "localizacao": "São Paulo - SP"
  }')

LISTING_ID=$(echo $LISTING_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Anúncio criado: $LISTING_ID${NC}\n"

# 4. Listar planos
echo -e "${BLUE}4. Listando planos...${NC}"
PLANS=$(curl -s -X GET $BASE_URL/plans)
echo -e "${GREEN}✓ Planos listados${NC}\n"

# 5. Criar checkout
echo -e "${BLUE}5. Criando sessão de checkout...${NC}"
CHECKOUT=$(curl -s -X POST $BASE_URL/checkout/plan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "plan_id": 1,
    "listing_id": "'$LISTING_ID'"
  }')

CHECKOUT_URL=$(echo $CHECKOUT | grep -o '"url":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Checkout criado${NC}"
echo -e "${GREEN}  URL: $CHECKOUT_URL${NC}\n"

echo -e "${BLUE}=== Teste Completado Com Sucesso ===${NC}"
```

Salve como `test-api.sh`, dê permissão e execute:
```bash
chmod +x test-api.sh
./test-api.sh
```

---

## 📝 Notas

- Todos os IDs usam UUID
- Tokens JWT expiram em 7 dias
- Anúncios começam em status "pendente_aprovacao"
- Comissão sobre vendas é 5%
- Use `Content-Type: application/json` em todos os POSTs

---

## 🐛 Troubleshooting

### Erro 401: Token inválido
- Verifique se o token está correto
- Verifique se não expirou (7 dias)
- Verifique se o header está `Authorization: Bearer <token>`

### Erro 404: Anúncio não encontrado
- Verifique o LISTING_ID
- Verifique se o anúncio foi aprovado pelo admin

### Erro 403: Não autorizado
- Verifique se você tem permissão (admin para admin endpoints)
- Verifique se você é o vendedor (para editar/deletar)

### Erro 422: Validação falhou
- Verifique os limites de caracteres
- Verifique os tipos de dados
- Verifique se categoria/brand existem
