# Guía de Despliegue - MundiTuerca

## Configuración Completada

### 1. Archivos de Environment Creados/Actualizados

#### Frontend (src/environments/)
- `environment.ts` - Desarrollo local (http://localhost:3002/api)
- `environment.docker.ts` - Docker (/api con proxy reverso)
- `environment.prod.ts` - Producción (https://your-production-server.com/api)

#### Backend (backend/)
- `.env` - Desarrollo local (localhost\SERVER1)
- `.env.docker` - Docker (sqlserver container)

### 2. Configuración de Build

#### Angular (angular.json)
- Agregada configuración `docker` para build
- Script `build:docker` en package.json

#### Docker
- `Dockerfile` - Frontend con Nginx
- `backend/Dockerfile` - Backend con Node.js
- `docker-compose.yml` - Orquestación completa
- `.dockerignore` - Optimización de build

### 3. Configuración de Nginx
- Proxy reverso para API (/api → backend:3002)
- Configuración SPA para Angular
- Headers de seguridad
- Compresión gzip
- Cache para archivos estáticos

## Comandos de Despliegue

### Opción 1: Script Automático (Windows)
```powershell
.\deploy-docker.ps1
```

### Opción 2: Manual
```bash
# Construir y ejecutar
docker-compose up --build -d

# Ver logs
docker-compose logs -f

# Parar servicios
docker-compose down
```

## Servicios y Puertos

| Servicio | Puerto | URL |
|----------|--------|-----|
| Frontend | 80 | http://localhost |
| Backend API | 3002 | http://localhost:3002 |
| SQL Server | 1433 | localhost:1433 |

## Flujo de Datos

```
Usuario → Frontend (Nginx:80) → API (/api) → Backend (Node:3002) → SQL Server (1433)
```

## Configuración de Red Docker

- Red interna: `mundituerca-network`
- Frontend se comunica con Backend vía proxy reverso
- Backend se comunica con SQL Server por nombre de servicio

## Verificación del Despliegue

1. **Frontend**: Abrir http://localhost
2. **API Health**: http://localhost:3002/health
3. **Logs**: `docker-compose logs -f`

## Troubleshooting

### Frontend no carga
- Verificar build: `docker-compose logs frontend`
- Verificar Nginx: Revisar `nginx.conf`

### API no responde
- Verificar backend: `docker-compose logs api`
- Verificar conexión DB: `docker-compose logs sqlserver`

### Base de datos no conecta
- Esperar inicialización completa (puede tomar 2-3 minutos)
- Verificar credenciales en `.env.docker`

## Desarrollo vs Producción

### Desarrollo Local
```bash
npm start  # Frontend: http://localhost:8100
cd backend && npm start  # Backend: http://localhost:3002
```

### Docker (Simulación Producción)
```bash
docker-compose up --build
# Frontend: http://localhost
# Todo integrado
```

## Próximos Pasos

1. Configurar dominio personalizado
2. Certificados SSL para HTTPS
3. Variables de environment para producción
4. Backup automático de base de datos
5. Monitoreo y logs centralizados