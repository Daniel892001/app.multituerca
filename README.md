# MundiTuerca App - Aplicación Móvil de Repuestos

Una aplicación móvil completa para la gestión de inventario y ventas de repuestos automotrices, desarrollada con Ionic Angular y conectada a SQL Server.

## 🚀 Características Principales

- ✅ **Autenticación completa** con SQL Server
- ✅ **Catálogo de productos** con búsqueda avanzada
- ✅ **Carrito de compras** persistente
- ✅ **Gestión de pedidos** completa
- ✅ **Panel administrativo** para gestión
- ✅ **Diseño responsive** y moderno
- ✅ **API REST** con Node.js y Express

## 📋 Prerrequisitos

### Software Requerido:
- **Node.js** (v18 o superior)
- **npm** (v9 o superior)
- **Ionic CLI** (`npm install -g @ionic/cli`)
- **SQL Server** (2019 o superior)
- **SQL Server Management Studio** (opcional, para gestión de BD)

### Base de Datos:
- SQL Server con la base de datos **RepuestosApp** creada
- Usuario con permisos de lectura/escritura

## ⚙️ Configuración del Proyecto

### 1. Clonar y Configurar el Proyecto

```bash
# Clonar el repositorio (si aplica)
git clone <repository-url>
cd MundiTuercaApp

# Instalar dependencias del frontend
npm install

# Instalar dependencias del backend
cd backend
npm install
cd ..
```

### 2. Configurar la Base de Datos

#### Opción A: Usar tu base de datos existente
Si ya tienes la base de datos **RepuestosApp**, asegúrate de que tenga las siguientes tablas:

```sql
-- Tablas mínimas requeridas:
- Users (Id, Email, PasswordHash, Name, Phone, RoleId, IsActive, CreatedAt, UpdatedAt)
- Roles (Id, Name, Description, CreatedAt, UpdatedAt)
- Products (Id, Name, Description, Price, CategoryId, Brand, VehicleModel, etc.)
- Categories (Id, Name, Icon, ParentId, IsActive, CreatedAt)
- Orders (Id, UserId, Total, Status, ShippingAddressId, PaymentMethod, etc.)
- OrderItems (Id, OrderId, ProductId, Quantity, UnitPrice)
- Addresses (Id, UserId, Street, City, State, ZipCode, Country, IsDefault)
- UserSessions (Id, UserId, Token, ExpiresAt, CreatedAt)
```

#### Opción B: Crear estructura completa
Si necesitas crear la estructura completa, ejecuta el script:

```sql
-- Ejecutar el contenido de: database/sql-server-schema.sql
```

### 3. Configurar Variables de Entorno

```bash
# En la carpeta backend, copia el archivo de ejemplo
cd backend
cp .env.example .env

# Edita el archivo .env con tus datos:
nano .env  # o usa tu editor preferido
```

**Configuración del archivo `.env`:**

```env
# Configuración del servidor
PORT=3000
NODE_ENV=development

# Configuración de SQL Server
DB_SERVER=DESKTOP-BKAV01U\SERVER1
DB_PORT=1433
DB_DATABASE=RepuestosApp
DB_USER=sa
DB_PASSWORD=TU_PASSWORD_REAL_AQUI
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true

# JWT Configuration
JWT_SECRET=mundituerca-super-secret-jwt-key-2024
JWT_EXPIRES_IN=24h

# CORS Configuration
CORS_ORIGIN=http://localhost:8100
```

**⚠️ IMPORTANTE:** Reemplaza `TU_PASSWORD_REAL_AQUI` con tu contraseña real de SQL Server.

### 4. Probar la Conexión a la Base de Datos

```bash
# Desde la carpeta backend
cd backend
node test-connection.js
```

Si la conexión es exitosa, verás algo como:

```
🔍 Probando conexión a SQL Server...
📍 Servidor: DESKTOP-BKAV01U\SERVER1
🗄️  Base de datos: RepuestosApp
👤 Usuario: sa

1️⃣ Probando conexión básica...
✅ Conexión exitosa!
📊 Información del servidor:
   - Versión: Microsoft SQL Server 2019...
   - Base de datos: RepuestosApp
   - Fecha/Hora: 2024-01-08T...

✅ Prueba de conexión completada exitosamente!
```

## 🚀 Ejecutar la Aplicación

### 1. Iniciar el Backend (API)

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Deberías ver:
# 🚀 Servidor MundiTuerca API iniciado exitosamente
# 📍 Puerto: 3000
# 🌍 Entorno: development
# 🗄️  Base de datos: RepuestosApp
```

### 2. Iniciar el Frontend (Ionic)

```bash
# Terminal 2 - Frontend (desde la raíz del proyecto)
ionic serve

# Deberías ver:
# [INFO] Development server running!
# Local: http://localhost:8100
```

### 3. Probar la Aplicación

1. **Abrir en el navegador:** http://localhost:8100
2. **Probar la API:** http://localhost:3000/health
3. **Probar conexión DB:** http://localhost:3000/api/test-db

## 👥 Usuarios de Prueba

Si ejecutaste el script completo de la base de datos, tendrás estos usuarios:

### Administrador:
```
Email: admin@mundituerca.com
Contraseña: admin123
```

### Usuario Normal:
```
Email: demo@mundituerca.com
Contraseña: demo123
```

### Empleado:
```
Email: empleado@mundituerca.com
Contraseña: demo123
```

## 🔧 Solución de Problemas

### Error de Conexión a SQL Server

**Problema:** `ConnectionError: Failed to connect to...`

**Soluciones:**
1. Verifica que SQL Server esté ejecutándose
2. Confirma el nombre del servidor en `.env`
3. Verifica las credenciales de usuario
4. Asegúrate de que TCP/IP esté habilitado en SQL Server
5. Verifica que el puerto 1433 esté abierto

### Error de Autenticación

**Problema:** `Login failed for user 'sa'`

**Soluciones:**
1. Verifica la contraseña en el archivo `.env`
2. Confirma que el usuario tenga permisos en la base de datos
3. Verifica que la autenticación de SQL Server esté habilitada

### Error de Base de Datos No Encontrada

**Problema:** `Cannot open database "RepuestosApp"`

**Soluciones:**
1. Verifica que la base de datos exista
2. Confirma el nombre en el archivo `.env`
3. Asegúrate de que el usuario tenga acceso a la base de datos

### Error de CORS

**Problema:** `Access to XMLHttpRequest has been blocked by CORS policy`

**Soluciones:**
1. Verifica que el backend esté ejecutándose en el puerto 3000
2. Confirma la configuración de CORS en el archivo `.env`

## 📱 Compilar para Dispositivos Móviles

### Android:
```bash
# Agregar plataforma Android
ionic capacitor add android

# Compilar y sincronizar
ionic capacitor build android

# Abrir en Android Studio
ionic capacitor open android
```

### iOS:
```bash
# Agregar plataforma iOS (solo en macOS)
ionic capacitor add ios

# Compilar y sincronizar
ionic capacitor build ios

# Abrir en Xcode
ionic capacitor open ios
```

## 📊 Estructura del Proyecto

```
MundiTuercaApp/
├── src/                          # Frontend Ionic Angular
│   ├── app/
│   │   ├── models/              # Modelos de datos
│   │   ├── services/            # Servicios (Auth, Products, Cart)
│   │   ├── pages/               # Páginas de la aplicación
│   │   └── tabs/                # Navegación por tabs
│   └── assets/                  # Recursos estáticos
├── backend/                     # API Backend Node.js
│   ├── config/                  # Configuración de BD
│   ├── middleware/              # Middleware de autenticación
│   ├── routes/                  # Rutas de la API
│   └── server.js               # Servidor principal
├── database/                    # Scripts de base de datos
│   └── sql-server-schema.sql   # Esquema completo
└── README.md                   # Este archivo
```

## 🔐 Seguridad

- **JWT Tokens:** Para autenticación segura
- **Bcrypt:** Para hash de contraseñas
- **Rate Limiting:** Protección contra ataques
- **CORS:** Configuración de origen cruzado
- **Helmet:** Headers de seguridad
- **Validación:** Sanitización de datos de entrada

## 🚀 Próximas Funcionalidades

- [ ] Escáner de códigos QR/barras
- [ ] Notificaciones push
- [ ] Panel administrativo completo
- [ ] Reportes y analytics
- [ ] Integración con sistemas de pago
- [ ] Geolocalización para envíos
- [ ] Chat de soporte en tiempo real

## 📞 Soporte

Si tienes problemas con la configuración o ejecución:

1. **Revisa los logs** en la consola del backend y frontend
2. **Verifica la conexión** con `node test-connection.js`
3. **Confirma las variables** de entorno en `.env`
4. **Consulta la documentación** de Ionic y SQL Server

---

**Desarrollado por:** Kiro AI Assistant  
**Tecnologías:** Ionic Angular, Node.js, Express, SQL Server  
**Versión:** 1.0.0