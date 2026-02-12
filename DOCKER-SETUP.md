# Configuración Docker para MundiTuerca

Este documento describe cómo configurar y ejecutar la aplicación MundiTuerca usando Docker.

## Arquitectura

La aplicación se compone de 3 servicios principales:

1. **SQL Server** - Base de datos (Puerto 1433)
2. **Backend API** - Servidor Node.js/Express (Puerto 3002)
3. **Frontend** - Aplicación Angular/Ionic servida por Nginx (Puerto 80)

## Configuraciones de Environment

### Desarrollo Local
- `environment.ts` - Para desarrollo local (http://localhost:3002/api)

### Docker
- `environment.docker.ts` - Para contenedores Docker (/api con proxy reverso)

### Producción
- `environment.prod.ts` - Para servidor de producción

## Comandos de Docker

### Construir y ejecutar todos los servicios
```bash
docker-compose up --build
```

### Ejecutar en segundo plano
```bash
docker-compose up -d --build
```

### Ver logs
```bash
docker-compose logs -f
```

### Parar servicios
```bash
docker-compose down
```

### Limpiar volúmenes (CUIDADO: Borra la base de datos)
```bash
docker-compose down -v
```

## Acceso a la Aplicación

- **Frontend**: http://localhost
- **API**: http://localhost:3002
- **SQL Server**: localhost:1433

## Credenciales por Defecto

### SQL Server
- Usuario: `sa`
- Contraseña: `MundiTuerca2024!`
- Base de datos: `MundiTuercaDB`

### Aplicación
- Admin: Se crea automáticamente durante la inicialización

## Configuración de Red

Los servicios se comunican a través de la red interna `mundituerca-network`:
- Frontend → API: A través de proxy reverso Nginx
- API → SQL Server: Conexión directa por nombre de servicio

## Troubleshooting

### El frontend no puede conectar al API
1. Verificar que el servicio API esté corriendo: `docker-compose logs api`
2. Verificar la configuración de Nginx en `nginx.conf`
3. Verificar que el environment correcto esté siendo usado

### La base de datos no se inicializa
1. Verificar logs de SQL Server: `docker-compose logs sqlserver`
2. Verificar que los scripts de inicialización estén en `database/`
3. Puede tomar varios minutos en el primer inicio

### Problemas de permisos
En sistemas Linux/Mac, puede ser necesario ajustar permisos:
```bash
sudo chown -R $USER:$USER .
```

## Desarrollo

Para desarrollo local sin Docker, usar:
```bash
npm start  # Frontend en http://localhost:8100
```

Y ejecutar el backend por separado desde la carpeta `backend/`.