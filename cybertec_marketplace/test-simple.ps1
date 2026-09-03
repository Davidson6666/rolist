# Script de teste simplificado

$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjYTE5ZWM2NS04YjE4LTQyZGQtOWRiYy1lNjM1MzE2MjY3YTMiLCJpYXQiOjE3ODY5OTQ1NzAsImV4cCI6MTc4NzU5OTM3MH0.bKSgCEIcQLwSGZtdQo1o3lZun_zy41r-Dk4bF3HKA0g"

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

$body = @{
    titulo = "RTX 3060 Ti Como Nova"
    descricao = "Placa de vídeo em perfeito estado, nunca foi usada para mineração."
    preco = 2500.00
    condicao = "seminovo"
    categoria_id = 2
    brand_id = 3
    localizacao = "São Paulo - SP"
} | ConvertTo-Json

Write-Host "📝 Criando anúncio..." -ForegroundColor Cyan

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/listings" `
  -Method Post `
  -Headers $headers `
  -Body $body

Write-Host $response | ConvertTo-Json -Depth 10
