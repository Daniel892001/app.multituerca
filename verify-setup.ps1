# Script de verificación para la configuración Docker
Write-Host "=== Verificación de Configuración Docker ===" -ForegroundColor Green

# Verificar archivos necesarios
$requiredFiles = @(
    "docker-compose.yml",
    "Dockerfile",
    "nginx.conf",
    "backend/Dockerfile",
    "backend/.env.docker",
    "src/environments/environment.docker.ts"
)

Write-Host "Verificando archivos necesarios..." -ForegroundColor Yellow
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "✓ $file" -ForegroundColor Green
    } else {
        Write-Host "✗ $file - FALTANTE" -ForegroundColor Red
    }
}

# Verificar configuración de Angular
Write-Host "`nVerificando configuración de Angular..." -ForegroundColor Yellow
$angularConfig = Get-Content "angular.json" | ConvertFrom-Json
if ($angularConfig.projects.app.architect.build.configurations.docker) {
    Write-Host "✓ Configuración Docker en angular.json" -ForegroundColor Green
} else {
    Write-Host "✗ Configuración Docker faltante en angular.json" -ForegroundColor Red
}

# Verificar script de build
$packageJson = Get-Content "package.json" | ConvertFrom-Json
if ($packageJson.scripts."build:docker") {
    Write-Host "✓ Script build:docker en package.json" -ForegroundColor Green
} else {
    Write-Host "✗ Script build:docker faltante en package.json" -ForegroundColor Red
}

Write-Host "`n=== Comandos para ejecutar ===" -ForegroundColor Cyan
Write-Host "1. Despliegue completo: .\deploy-docker.ps1" -ForegroundColor White
Write-Host "2. Manual: docker-compose up --build -d" -ForegroundColor White
Write-Host "3. Ver logs: docker-compose logs -f" -ForegroundColor White
Write-Host "4. Parar: docker-compose down" -ForegroundColor White

Write-Host "`n=== URLs de acceso ===" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost" -ForegroundColor White
Write-Host "API: http://localhost:3002" -ForegroundColor White
Write-Host "SQL Server: localhost:1433" -ForegroundColor White