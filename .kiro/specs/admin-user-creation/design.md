# Design Document

## Overview

Esta funcionalidad extiende el panel de administración existente para permitir la creación directa de usuarios empleado y administrador, eliminando la necesidad de que estos usuarios pasen por el proceso de solicitud de registro. El diseño se integra con la arquitectura existente del sistema, utilizando las mismas tablas de base de datos y servicios de autenticación.

## Architecture

### Frontend Architecture
- **Nueva sección en Admin Panel**: Se agregará un cuarto segmento "Usuarios" al panel de administración existente
- **Modal de creación de usuarios**: Componente reutilizable para crear usuarios con diferentes roles
- **Lista de usuarios**: Vista para gestionar usuarios existentes con funciones de búsqueda y filtrado
- **Integración con AuthService**: Extensión del servicio existente para incluir métodos de creación de usuarios

### Backend Architecture
- **Extensión de rutas de autenticación**: Nuevos endpoints en `/api/auth/admin/` para creación y gestión de usuarios
- **Servicio de email**: Implementación de notificaciones por email para credenciales temporales
- **Validaciones de seguridad**: Verificación de permisos de administrador y validación de datos

## Components and Interfaces

### Frontend Components

#### 1. UserCreationModalComponent
```typescript
interface UserCreationForm {
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
  direccion?: string;
  role: 'empleado' | 'admin';
}

interface UserCreationModalProps {
  isOpen: boolean;
  onDismiss: (result?: { success: boolean; user?: User }) => void;
}
```

#### 2. UserManagementComponent
```typescript
interface UserListItem {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
}

interface UserFilters {
  search?: string;
  role?: string;
  status?: 'active' | 'inactive';
}
```

#### 3. AuthService Extensions
```typescript
interface CreateUserRequest {
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
  direccion?: string;
  role: 'empleado' | 'admin';
}

interface CreateUserResponse {
  success: boolean;
  message: string;
  data?: {
    user: User;
    temporaryPassword: string;
  };
}
```

### Backend API Endpoints

#### 1. POST /api/auth/admin/users
- **Purpose**: Crear nuevo usuario empleado o administrador
- **Authentication**: Requiere token de administrador
- **Request Body**: CreateUserRequest
- **Response**: CreateUserResponse

#### 2. GET /api/auth/admin/users
- **Purpose**: Obtener lista paginada de usuarios (ya existe, se mejorará)
- **Authentication**: Requiere token de administrador
- **Query Parameters**: page, limit, search, role, status
- **Response**: Lista de usuarios con metadatos de paginación

#### 3. PATCH /api/auth/admin/users/:userId
- **Purpose**: Actualizar información de usuario
- **Authentication**: Requiere token de administrador
- **Request Body**: Campos a actualizar
- **Response**: Usuario actualizado

#### 4. POST /api/auth/admin/users/:userId/reset-password
- **Purpose**: Generar nueva contraseña temporal
- **Authentication**: Requiere token de administrador
- **Response**: Confirmación de envío de email

## Data Models

### Database Schema Extensions
Las tablas existentes ya soportan la funcionalidad requerida:

```sql
-- Tabla Clientes (ya existe)
-- Se utilizará para almacenar todos los usuarios
CREATE TABLE Clientes (
    ClienteID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Apellido NVARCHAR(100),
    Email NVARCHAR(150) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    Telefono NVARCHAR(20),
    Direccion NVARCHAR(255),
    RoleID INT,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (RoleID) REFERENCES Roles(RoleID)
);

-- Tabla Roles (ya existe)
CREATE TABLE Roles (
    RoleID INT IDENTITY(1,1) PRIMARY KEY,
    RoleName NVARCHAR(50) NOT NULL UNIQUE,
    Permissions NVARCHAR(MAX),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Nueva tabla para auditoría de creación de usuarios
CREATE TABLE UserCreationLog (
    LogID INT IDENTITY(1,1) PRIMARY KEY,
    CreatedUserId INT NOT NULL,
    CreatedByUserId INT NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    InitialRole NVARCHAR(50) NOT NULL,
    FOREIGN KEY (CreatedUserId) REFERENCES Clientes(ClienteID),
    FOREIGN KEY (CreatedByUserId) REFERENCES Clientes(ClienteID)
);
```

### Password Generation Strategy
```typescript
interface PasswordPolicy {
  length: number; // 12 caracteres
  includeUppercase: boolean; // true
  includeLowercase: boolean; // true
  includeNumbers: boolean; // true
  includeSpecialChars: boolean; // true
  excludeAmbiguous: boolean; // true (evitar 0, O, l, I)
}
```

## Error Handling

### Frontend Error Handling
- **Validación de formularios**: Validación en tiempo real con mensajes específicos
- **Manejo de errores de API**: Toast messages para errores de servidor
- **Estados de carga**: Indicadores visuales durante operaciones asíncronas
- **Rollback optimista**: Revertir cambios locales si falla la operación en servidor

### Backend Error Handling
- **Validación de entrada**: Usar express-validator para validar datos
- **Errores de duplicación**: Manejo específico para emails duplicados
- **Errores de permisos**: Respuestas 403 para usuarios no autorizados
- **Errores de base de datos**: Logging detallado y respuestas genéricas al cliente

### Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
  code?: string;
}
```

## Testing Strategy

### Unit Tests
- **Frontend Components**: Testing de componentes con Angular Testing Utilities
- **Services**: Mocking de HTTP calls y testing de lógica de negocio
- **Backend Routes**: Testing de endpoints con supertest
- **Validation Logic**: Testing de validadores y sanitizadores

### Integration Tests
- **User Creation Flow**: Test completo desde frontend hasta base de datos
- **Email Notification**: Testing de envío de emails (con mocks)
- **Permission Validation**: Testing de restricciones de acceso
- **Database Transactions**: Testing de rollback en caso de errores

### Test Data
```typescript
const testUsers = {
  validEmployee: {
    nombre: 'Juan',
    apellido: 'Pérez',
    email: 'juan.perez@test.com',
    telefono: '+593991234567',
    role: 'empleado'
  },
  validAdmin: {
    nombre: 'María',
    apellido: 'González',
    email: 'maria.gonzalez@test.com',
    role: 'admin'
  },
  duplicateEmail: {
    nombre: 'Pedro',
    apellido: 'López',
    email: 'admin@mundituerca.com', // Email ya existente
    role: 'empleado'
  }
};
```

## Security Considerations

### Authentication & Authorization
- **Admin-only access**: Verificación estricta de rol de administrador
- **Token validation**: Validación de JWT en cada request
- **Session management**: Tracking de sesiones activas

### Password Security
- **Temporary passwords**: Generación segura con crypto.randomBytes
- **Password hashing**: bcrypt con salt rounds configurables
- **Force password change**: Marcar usuarios para cambio obligatorio en primer login

### Data Validation
- **Input sanitization**: Sanitización de todos los inputs del usuario
- **Email validation**: Validación de formato y dominio de email
- **SQL injection prevention**: Uso de parámetros preparados

### Audit Trail
- **User creation logging**: Registro de quién creó qué usuario y cuándo
- **Permission changes**: Log de cambios de roles y permisos
- **Failed attempts**: Logging de intentos fallidos de creación

## Email Service Integration

### Email Configuration
```typescript
interface EmailConfig {
  service: 'smtp' | 'sendgrid' | 'ses';
  host?: string;
  port?: number;
  secure?: boolean;
  auth: {
    user: string;
    pass: string;
  };
}
```

### Email Templates
- **Welcome Email**: Template para nuevos usuarios con credenciales
- **Password Reset**: Template para reset de contraseñas
- **Account Status**: Template para notificaciones de cambios de estado

### Email Content
```typescript
interface WelcomeEmailData {
  userName: string;
  userEmail: string;
  temporaryPassword: string;
  loginUrl: string;
  role: string;
  companyName: string;
}
```

## Performance Considerations

### Frontend Performance
- **Lazy loading**: Cargar componentes de gestión de usuarios solo cuando se necesiten
- **Virtual scrolling**: Para listas grandes de usuarios
- **Debounced search**: Evitar múltiples requests durante búsqueda
- **Optimistic updates**: Actualizar UI inmediatamente, confirmar con servidor

### Backend Performance
- **Database indexing**: Índices en campos de búsqueda frecuente
- **Query optimization**: Usar JOINs eficientes para obtener datos relacionados
- **Caching**: Cache de roles y permisos para evitar queries repetitivas
- **Pagination**: Limitar resultados para evitar sobrecarga

### Scalability
- **Batch operations**: Soporte para creación de múltiples usuarios
- **Background jobs**: Envío de emails en background
- **Rate limiting**: Prevenir abuso de endpoints de creación
- **Connection pooling**: Gestión eficiente de conexiones de base de datos