# Script de despliegue Docker para MundiTuerca
# Ejecutar como: .\deploy-docker.ps1

Write-Host "=== Despliegue Docker MundiTuerca ===" -ForegroundColor Green

# Verificar que Docker esté instalado
if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Docker no está instalado o no está en el PATH" -ForegroundColor Red
    exit 1
}

# Verificar que Docker Compose esté disponible
if (!(Get-Command docker-compose -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Docker Compose no está instalado" -ForegroundColor Red
    exit 1
}

# Parar servicios existentes si están corriendo
Write-Host "Parando servicios existentes..." -ForegroundColor Yellow
docker-compose down

# Construir y ejecutar servicios
Write-Host "Construyendo y ejecutando servicios..." -ForegroundColor Yellow
docker-compose up --build -d

# Esperar a que los servicios estén listos
Write-Host "Esperando a que los servicios estén listos..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Verificar estado de los servicios
Write-Host "Estado de los servicios:" -ForegroundColor Green
docker-compose ps

# Mostrar información de acceso
Write-Host ""
Write-Host "=== Aplicación desplegada exitosamente ===" -ForegroundColor Green
Write-Host "Frontend: http://localhost" -ForegroundColor Cyan
Write-Host "API: http://localhost:3002" -ForegroundColor Cyan
Write-Host "SQL Server: localhost:1433" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para ver logs: docker-compose logs -f" -ForegroundColor Yellow
Write-Host "Para parar: docker-compose down" -ForegroundColor Yellow