# Design Document

## Overview

El error "Http failure response for http://localhost:3002/api/auth/login: 0 Unknown Error" indica un problema de conectividad entre el frontend y el backend. Después de analizar el código, se identificó que existe una discrepancia de configuración de puertos: el frontend está configurado para conectarse al puerto 3002, mientras que el backend está configurado para ejecutarse en el puerto 3001.

Este diseño aborda la implementación de un sistema robusto de diagnóstico y corrección de errores de autenticación, incluyendo validación de conectividad, manejo de errores mejorado, y herramientas de diagnóstico.

## Architecture

### Componentes Principales

1. **Frontend Authentication Service** - Manejo de autenticación con diagnóstico mejorado
2. **Backend Authentication Routes** - Endpoints de autenticación con logging detallado
3. **Configuration Management** - Sistema centralizado de configuración
4. **Error Handling System** - Manejo robusto de errores con categorización
5. **Diagnostic Tools** - Herramientas para diagnosticar problemas de conectividad

### Flujo de Autenticación Mejorado

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant D as Diagnostic Service
    participant B as Backend
    participant DB as Database

    U->>F: Intenta login
    F->>D: Verificar conectividad
    D->>B: Health check
    alt Backend disponible
        B->>D: OK
        D->>F: Conectividad OK
        F->>B: POST /api/auth/login
        B->>DB: Validar credenciales
        DB->>B: Resultado
        B->>F: Respuesta de autenticación
        F->>U: Login exitoso/fallido
    else Backend no disponible
        D->>F: Error de conectividad
        F->>U: Mensaje de error específico
    end
```

## Components and Interfaces

### 1. Configuration Service

```typescript
interface AppConfig {
  apiUrl: string;
  apiPort: number;
  healthCheckEndpoint: string;
  retryAttempts: number;
  retryDelay: number;
}
```

### 2. Diagnostic Service

```typescript
interface DiagnosticResult {
  isConnected: boolean;
  responseTime: number;
  error?: string;
  serverInfo?: {
    version: string;
    environment: string;
    database: string;
  };
}

interface ConnectivityService {
  checkBackendHealth(): Promise<DiagnosticResult>;
  validateConfiguration(): ConfigValidationResult;
  runFullDiagnostic(): Promise<DiagnosticReport>;
}
```

### 3. Enhanced Auth Service

```typescript
interface AuthServiceEnhanced {
  login(email: string, password: string): Observable<User>;
  diagnoseLoginError(error: any): ErrorDiagnosis;
  retryWithBackoff<T>(operation: () => Observable<T>): Observable<T>;
}

interface ErrorDiagnosis {
  category: 'network' | 'server' | 'authentication' | 'configuration';
  message: string;
  suggestedAction: string;
  technicalDetails?: any;
}
```

### 4. Backend Health Monitoring

```javascript
interface HealthCheckResponse {
  success: boolean;
  timestamp: string;
  environment: string;
  database: {
    connected: boolean;
    responseTime: number;
  };
  server: {
    uptime: number;
    memory: object;
  };
}
```

## Data Models

### Error Classification

```typescript
enum ErrorCategory {
  NETWORK_ERROR = 'network',
  SERVER_ERROR = 'server', 
  AUTH_ERROR = 'authentication',
  CONFIG_ERROR = 'configuration'
}

interface AuthError {
  category: ErrorCategory;
  code: string;
  message: string;
  timestamp: Date;
  context: {
    url?: string;
    method?: string;
    statusCode?: number;
    responseTime?: number;
  };
}
```

### Diagnostic Report

```typescript
interface DiagnosticReport {
  timestamp: Date;
  overallStatus: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    frontend: DiagnosticCheck;
    backend: DiagnosticCheck;
    database: DiagnosticCheck;
    network: DiagnosticCheck;
  };
  recommendations: string[];
}

interface DiagnosticCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  responseTime?: number;
  error?: string;
  details?: any;
}
```

## Error Handling

### Error Categories and Responses

1. **Network Errors (Status 0)**
   - CORS issues
   - Port mismatch
   - Server not running
   - Network connectivity problems

2. **Server Errors (5xx)**
   - Database connection issues
   - Internal server errors
   - Configuration problems

3. **Authentication Errors (401, 403)**
   - Invalid credentials
   - Expired tokens
   - Insufficient permissions

4. **Client Errors (4xx)**
   - Malformed requests
   - Validation errors

### Error Handling Strategy

```typescript
class ErrorHandler {
  handleAuthError(error: any): ErrorDiagnosis {
    if (error.status === 0) {
      return this.handleNetworkError(error);
    } else if (error.status >= 500) {
      return this.handleServerError(error);
    } else if (error.status === 401 || error.status === 403) {
      return this.handleAuthenticationError(error);
    } else {
      return this.handleClientError(error);
    }
  }
}
```

### Retry Logic with Exponential Backoff

```typescript
interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffFactor: number;
}
```

## Testing Strategy

### Unit Tests

1. **Configuration Service Tests**
   - Validación de configuración
   - Detección de discrepancias de puerto
   - Manejo de configuraciones inválidas

2. **Diagnostic Service Tests**
   - Health checks
   - Detección de errores de red
   - Validación de respuestas del servidor

3. **Auth Service Tests**
   - Manejo de diferentes tipos de error
   - Retry logic
   - Token management

### Integration Tests

1. **End-to-End Authentication Flow**
   - Login exitoso
   - Manejo de credenciales inválidas
   - Recuperación de errores de red

2. **Error Scenarios**
   - Backend no disponible
   - Base de datos desconectada
   - Problemas de CORS

### Manual Testing Scenarios

1. **Port Mismatch Testing**
   - Frontend en 3002, Backend en 3001
   - Frontend en 3001, Backend en 3002
   - Ambos en el mismo puerto

2. **Network Failure Simulation**
   - Backend detenido
   - Firewall bloqueando conexiones
   - DNS resolution issues

## Implementation Phases

### Phase 1: Configuration Fix
- Corregir discrepancia de puertos
- Centralizar configuración
- Validar configuración al inicio

### Phase 2: Enhanced Error Handling
- Implementar categorización de errores
- Mejorar mensajes de error para usuarios
- Agregar logging detallado

### Phase 3: Diagnostic Tools
- Health check endpoint mejorado
- Herramientas de diagnóstico frontend
- Dashboard de monitoreo

### Phase 4: Resilience Features
- Retry logic con backoff
- Circuit breaker pattern
- Graceful degradation

## Security Considerations

1. **Error Information Disclosure**
   - No exponer información sensible en errores
   - Logs detallados solo en desarrollo
   - Sanitización de mensajes de error

2. **Rate Limiting**
   - Protección contra ataques de fuerza bruta
   - Throttling de intentos de login

3. **Token Security**
   - Validación de tokens expirados
   - Secure storage de tokens
   - Automatic token refresh

## Monitoring and Logging

### Frontend Logging
```typescript
interface FrontendLog {
  level: 'info' | 'warn' | 'error';
  category: string;
  message: string;
  timestamp: Date;
  context?: any;
}
```

### Backend Logging
```javascript
const logLevels = {
  ERROR: 'error',
  WARN: 'warn', 
  INFO: 'info',
  DEBUG: 'debug'
};
```

### Metrics to Track
- Login success/failure rates
- Response times
- Error frequencies by category
- Backend health status
- Database connection status