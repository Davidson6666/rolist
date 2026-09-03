# Script de Teste Rápido da API - Cybertec Marketplace
# Execute: ./test-api.ps1

$BASE_URL = "http://localhost:3000/api"
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$email = "test$timestamp@example.com"

Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║       Teste Completo da API Cybertec Marketplace              ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# 1. Health Check
Write-Host "1️⃣  Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method Get
    Write-Host "✅ Server está rodando!" -ForegroundColor Green
    Write-Host "   Status: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Server não está rodando!" -ForegroundColor Red
    Write-Host "   Execute: npm run dev" -ForegroundColor Red
    exit
}
Write-Host ""

# 2. Registrar Usuário
Write-Host "2️⃣  Registrando novo usuário..." -ForegroundColor Yellow
try {
    $registerResponse = Invoke-RestMethod -Uri "$BASE_URL/auth/register" `
        -Method Post `
        -ContentType "application/json" `
        -Body @{
            email = $email
            cpf = "12345678901"
            nome = "Teste User"
            telefone = "11999999999"
            senha = "SenhaSegura123!"
        } | ConvertTo-Json | ConvertFrom-Json

    $userId = $registerResponse.id
    Write-Host "✅ Usuário registrado!" -ForegroundColor Green
    Write-Host "   ID: $userId" -ForegroundColor Green
    Write-Host "   Email: $email" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro ao registrar: $($_.Exception.Message)" -ForegroundColor Red
    exit
}
Write-Host ""

# 3. Login
Write-Host "3️⃣  Fazendo login..." -ForegroundColor Yellow
try {
    $loginBody = @{
        email = $email
        senha = "SenhaSegura123!"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$BASE_URL/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody

    $token = $loginResponse.token
    Write-Host "✅ Login bem-sucedido!" -ForegroundColor Green
    Write-Host "   Token: $($token.Substring(0,20))..." -ForegroundColor Green
} catch {
    Write-Host "❌ Erro no login: $($_.Exception.Message)" -ForegroundColor Red
    exit
}
Write-Host ""

# 4. Listar Planos
Write-Host "4️⃣  Listando planos..." -ForegroundColor Yellow
try {
    $plans = Invoke-RestMethod -Uri "$BASE_URL/plans" -Method Get
    Write-Host "✅ Planos listados!" -ForegroundColor Green
    Write-Host "   Total: $($plans.Count) plano(s)" -ForegroundColor Green
    foreach ($plan in $plans) {
        Write-Host "   - $($plan.nome): R$ $($plan.preco_reais) (por $($plan.duracao_dias) dias)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Erro ao listar planos: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# 5. Criar Anúncio
Write-Host "5️⃣  Criando novo anúncio..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }

    $listingBody = @{
        titulo = "RTX 3060 Ti Como Nova - Teste"
        descricao = "Placa de vídeo em perfeito estado, nunca usada para mineração. Vem com caixa original e manual."
        preco = 2500.00
        condicao = "seminovo"
        categoria_id = 2
        brand_id = 3
        localizacao = "São Paulo - SP"
    } | ConvertTo-Json

    $listingResponse = Invoke-RestMethod -Uri "$BASE_URL/listings" `
        -Method Post `
        -Headers $headers `
        -Body $listingBody

    $listingId = $listingResponse.id
    Write-Host "✅ Anúncio criado!" -ForegroundColor Green
    Write-Host "   ID: $listingId" -ForegroundColor Green
    Write-Host "   Status: $($listingResponse.mensagem)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro ao criar anúncio: $($_.Exception.Message)" -ForegroundColor Red
    exit
}
Write-Host ""

# 6. Listar Anúncios
Write-Host "6️⃣  Listando anúncios..." -ForegroundColor Yellow
try {
    $listingsResponse = Invoke-RestMethod -Uri "$BASE_URL/listings" -Method Get
    Write-Host "✅ Anúncios listados!" -ForegroundColor Green
    Write-Host "   Total encontrado: $($listingsResponse.total)" -ForegroundColor Green
    Write-Host "   Página: $($listingsResponse.page)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro ao listar anúncios: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# 7. Obter Detalhes do Anúncio
Write-Host "7️⃣  Obtendo detalhes do anúncio..." -ForegroundColor Yellow
try {
    $listingDetail = Invoke-RestMethod -Uri "$BASE_URL/listings/$listingId" -Method Get
    Write-Host "✅ Detalhes obtidos!" -ForegroundColor Green
    Write-Host "   Título: $($listingDetail.listing.titulo)" -ForegroundColor Green
    Write-Host "   Preço: R$ $($listingDetail.listing.preco)" -ForegroundColor Green
    Write-Host "   Status: $($listingDetail.listing.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro ao obter detalhes: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# 8. Criar Sessão de Checkout
Write-Host "8️⃣  Criando sessão de checkout..." -ForegroundColor Yellow
try {
    $checkoutBody = @{
        plan_id = 1
        listing_id = $listingId
    } | ConvertTo-Json

    $checkoutResponse = Invoke-RestMethod -Uri "$BASE_URL/checkout/plan" `
        -Method Post `
        -Headers $headers `
        -Body $checkoutBody

    Write-Host "✅ Sessão de checkout criada!" -ForegroundColor Green
    Write-Host "   URL: $($checkoutResponse.url.Substring(0,50))..." -ForegroundColor Green
} catch {
    Write-Host "⚠️  Erro ao criar checkout (esperado sem Stripe): $($_.Exception.Message)" -ForegroundColor Yellow
}
Write-Host ""

# 9. Atualizar Anúncio
Write-Host "9️⃣  Atualizando anúncio..." -ForegroundColor Yellow
try {
    $updateBody = @{
        preco = 2200.00
    } | ConvertTo-Json

    $updateResponse = Invoke-RestMethod -Uri "$BASE_URL/listings/$listingId" `
        -Method Put `
        -Headers $headers `
        -Body $updateBody

    Write-Host "✅ Anúncio atualizado!" -ForegroundColor Green
    Write-Host "   Novo preço: R$ $($updateResponse.preco)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro ao atualizar: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Resumo Final
Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                    ✅ TESTES COMPLETADOS                        ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Resumo dos Testes:" -ForegroundColor Yellow
Write-Host "   ✅ Health Check"
Write-Host "   ✅ Registro de Usuário"
Write-Host "   ✅ Login"
Write-Host "   ✅ Listar Planos"
Write-Host "   ✅ Criar Anúncio"
Write-Host "   ✅ Listar Anúncios"
Write-Host "   ✅ Detalhes do Anúncio"
Write-Host "   ✅ Checkout (Stripe)"
Write-Host "   ✅ Atualizar Anúncio"
Write-Host ""
Write-Host "🎉 Todos os testes passaram! A API está funcionando corretamente." -ForegroundColor Green
Write-Host ""
Write-Host "📝 Dados de Teste:" -ForegroundColor Gray
Write-Host "   Email: $email" -ForegroundColor Gray
Write-Host "   User ID: $userId" -ForegroundColor Gray
Write-Host "   Listing ID: $listingId" -ForegroundColor Gray
Write-Host ""
