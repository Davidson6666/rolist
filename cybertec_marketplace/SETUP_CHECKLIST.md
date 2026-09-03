# 📋 Checklist de Setup - Rolist Marketplace

## Pré-requisitos ✅

- [ ] Node.js 18+ instalado
- [ ] PostgreSQL 14+ instalado
- [ ] npm ou yarn instalado
- [ ] Git instalado

## Setup Inicial ✅

### 1. Clonar e Instalar
```bash
git clone <repo>
cd cybertec_marketplace
npm install
```
- [ ] Todas as dependências instaladas

### 2. Variáveis de Ambiente
```bash
cp .env.example .env
```
- [ ] DB_HOST configurado
- [ ] DB_PORT configurado
- [ ] DB_USER configurado
- [ ] DB_PASSWORD configurado
- [ ] DB_NAME configurado
- [ ] JWT_SECRET gerado (use: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- [ ] GOOGLE_GEMINI_API_KEY adicionado
- [ ] STRIPE_SECRET_KEY adicionado
- [ ] STRIPE_WEBHOOK_SECRET adicionado

### 3. Banco de Dados
```bash
# Opção 1: PostgreSQL local
createdb cybertec_marketplace
psql -U postgres -d cybertec_marketplace -f database.sql

# Opção 2: Docker Compose
docker-compose up -d
```
- [ ] Banco de dados criado
- [ ] Tabelas criadas com sucesso
- [ ] Dados iniciais inseridos (categorias, marcas, planos)

### 4. Iniciar Aplicação
```bash
npm run dev
```
- [ ] Servidor rodando em `http://localhost:3000`
- [ ] Conexão com BD confirmada
- [ ] Nenhum erro no console

## Testes de Conexão ✅

### Health Check
```bash
curl http://localhost:3000/health
# Deve retornar: {"status":"ok"}
```
- [ ] Health check respondendo

### Registrar Usuário
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "cpf": "12345678901",
    "nome": "Teste User",
    "telefone": "11999999999",
    "senha": "SenhaSegura123!"
  }'
```
- [ ] Usuário criado com sucesso
- [ ] Response contém id, email e nome

### Fazer Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "senha": "SenhaSegura123!"
  }'
```
- [ ] Login bem-sucedido
- [ ] Token JWT retornado
- [ ] Token salvo para uso em requests autenticadas

### Listar Planos
```bash
curl http://localhost:3000/api/plans
```
- [ ] 3 planos retornados
- [ ] Dados corretos (nome, preço, duração)

## Configuração de Integrações ✅

### Google Gemini API
- [ ] Conta Google Cloud criada
- [ ] API Generative AI ativada
- [ ] API key gerada
- [ ] API key adicionada ao .env

### Stripe
- [ ] Conta Stripe criada
- [ ] Modo teste ativado
- [ ] Secret key obtida
- [ ] Webhook secret obtido
- [ ] Chaves adicionadas ao .env

## Desenvolvimento ✅

### VSCode Extensions
```bash
code --install-extension esbenp.prettier-vscode
code --install-extension dbaeumer.vscode-eslint
```
- [ ] Prettier instalado
- [ ] ESLint instalado
- [ ] TypeScript language server funcionando

### Comandos Úteis
- [ ] `npm run dev` - Inicia server com auto-reload
- [ ] `npm run build` - Compila TypeScript
- [ ] `npm start` - Inicia servidor compilado
- [ ] `npm run typecheck` - Verifica tipos

## Documentação ✅

- [ ] README.md lido e entendido
- [ ] API_DOCUMENTATION.md consultado
- [ ] Estrutura de pastas entendida
- [ ] Fluxo de requisições mapeado

## Próximos Passos 🚀

- [ ] Implementar endpoints de vendas (markAsSold)
- [ ] Adicionar rota de análise de fotos (/api/ai/analyze)
- [ ] Implementar SES para envio de emails
- [ ] Adicionar testes unitários
- [ ] Configurar CI/CD
- [ ] Deploy em produção
- [ ] Monitoramento e logging

## Problemas Comuns 🔧

### Erro: "ECONNREFUSED" ao conectar BD
- Verificar se PostgreSQL está rodando
- Verificar credenciais em .env
- Executar: `psql -U postgres -h localhost`

### Erro: "JWT_SECRET undefined"
- Verificar se .env foi criado
- Verificar se JWT_SECRET tem valor
- Reiniciar servidor

### Erro: "Stripe API key invalid"
- Verificar se está usando chave correta (sk_test_...)
- Verificar se chave não expirou
- Gerar nova chave no dashboard Stripe

### Erro: "Gemini API error"
- Verificar se API está ativada
- Verificar se quota não foi excedida
- Verificar se API key está válida

---

**Data de setup:** ___/___/_____
**Responsável:** _________________
**Status:** ✅ Pronto para desenvolvimento
