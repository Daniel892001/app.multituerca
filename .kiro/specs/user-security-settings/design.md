# Design Document

## Overview

Esta funcionalidad implementará una página de configuración de seguridad accesible desde el perfil del usuario, donde podrán cambiar su nombre de usuario y contraseña de forma segura. El diseño seguirá los patrones de UI existentes en la aplicación y mantendrá la consistencia con el sistema de navegación actual.

## Architecture

### Component Structure
```
src/app/pages/
├── security-settings/
│   ├── security-settings.page.ts
│   ├── security-settings.page.html
│   └── security-settings.page.scss
└── profile/
    ├── profile.page.ts (updated)
    ├── profile.page.html (updated)
    └── profile.page.scss (updated)

src/app/services/
└── auth.service.ts (updated with new methods)
```

### Navigation Flow
1. **Profile Page** → Click "Privacidad y Seguridad" → **Security Settings Page**
2. **Security Settings Page** → Edit Username/Password → **Modal/Form**
3. **Success** → Toast notification → Stay on Security Settings or return to Profile

## Components and Interfaces

### SecuritySettingsPage Component

**Properties:**
```typescript
interface SecuritySettingsPage {
  currentUser: User | null;
  isLoading: boolean;
  showToast: boolean;
  toastMessage: string;
  toastColor: string;
  
  // Username editing
  isEditingUsername: boolean;
  newUsername: string;
  usernameError: string;
  
  // Password changing
  isChangingPassword: boolean;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  passwordErrors: {
    current: string;
    new: string;
    confirm: string;
  };
}
```

**Methods:**
```typescript
interface SecuritySettingsMethods {
  // Navigation
  goBack(): void;
  
  // Username management
  startEditingUsername(): void;
  cancelUsernameEdit(): void;
  saveUsername(): Promise<void>;
  validateUsername(username: string): boolean;
  
  // Password management
  startChangingPassword(): void;
  cancelPasswordChange(): void;
  changePassword(): Promise<void>;
  validatePassword(password: string): boolean;
  validatePasswordMatch(): boolean;
  
  // Utility
  showToastMessage(message: string, color: string): void;
  clearForm(): void;
}
```

### AuthService Updates

**New Methods:**
```typescript
interface AuthServiceUpdates {
  // Username management
  updateUsername(newUsername: string): Observable<AuthResponse>;
  checkUsernameAvailability(username: string): Observable<{available: boolean}>;
  
  // Password management
  changePassword(currentPassword: string, newPassword: string): Observable<AuthResponse>;
  validateCurrentPassword(password: string): Observable<{valid: boolean}>;
}
```

## Data Models

### User Model Updates
```typescript
interface User {
  id: number;
  email: string;
  username?: string; // New field for username (different from email)
  name?: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  phone?: string;
  addresses?: any[];
  createdAt?: Date;
  role: string;
  permissions?: any;
  lastPasswordChange?: Date; // New field for security tracking
}
```

### API Request/Response Models
```typescript
interface UpdateUsernameRequest {
  newUsername: string;
}

interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

interface SecurityResponse {
  success: boolean;
  message: string;
  data?: {
    user?: User;
    requiresReauth?: boolean;
  };
}
```

## Error Handling

### Username Validation
- **Required**: Username cannot be empty
- **Length**: 3-30 characters
- **Format**: Alphanumeric and underscores only
- **Uniqueness**: Must not be taken by another user
- **Reserved**: Cannot use system reserved names

### Password Validation
- **Current Password**: Must match existing password
- **New Password Requirements**:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter  
  - At least one number
  - At least one special character (optional but recommended)
- **Confirmation**: New password and confirmation must match
- **History**: Cannot reuse last 3 passwords (future enhancement)

### Error Messages
```typescript
const ERROR_MESSAGES = {
  USERNAME: {
    REQUIRED: 'El nombre de usuario es requerido',
    TOO_SHORT: 'El nombre de usuario debe tener al menos 3 caracteres',
    TOO_LONG: 'El nombre de usuario no puede exceder 30 caracteres',
    INVALID_FORMAT: 'Solo se permiten letras, números y guiones bajos',
    TAKEN: 'Este nombre de usuario ya está en uso',
    RESERVED: 'Este nombre de usuario no está disponible'
  },
  PASSWORD: {
    CURRENT_REQUIRED: 'La contraseña actual es requerida',
    CURRENT_INVALID: 'La contraseña actual es incorrecta',
    NEW_REQUIRED: 'La nueva contraseña es requerida',
    TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres',
    NO_UPPERCASE: 'La contraseña debe contener al menos una letra mayúscula',
    NO_LOWERCASE: 'La contraseña debe contener al menos una letra minúscula',
    NO_NUMBER: 'La contraseña debe contener al menos un número',
    MISMATCH: 'Las contraseñas no coinciden',
    SAME_AS_CURRENT: 'La nueva contraseña debe ser diferente a la actual'
  }
};
```

## Testing Strategy

### Unit Tests
- **SecuritySettingsPage Component**:
  - Form validation logic
  - Error handling
  - State management
  - Navigation methods

- **AuthService Updates**:
  - API calls for username/password updates
  - Validation methods
  - Error handling

### Integration Tests
- **Navigation Flow**: Profile → Security Settings → Back
- **Username Update**: Complete flow with validation
- **Password Change**: Complete flow with validation and re-authentication
- **Error Scenarios**: Network errors, validation failures, server errors

### E2E Tests
- **Happy Path**: User successfully changes username and password
- **Validation**: Form prevents invalid submissions
- **Security**: Ensures proper authentication throughout process

## Security Considerations

### Authentication
- All operations require valid authentication token
- Password changes trigger session invalidation (user must re-login)
- Username changes update session data immediately

### Data Protection
- Passwords never stored in plain text
- Current password verification happens server-side only
- New passwords hashed before storage
- Sensitive operations logged for audit trail

### Rate Limiting
- Username availability checks: 10 requests per minute
- Password change attempts: 3 attempts per hour
- Username changes: 1 change per day

### Session Management
- Password changes invalidate all other sessions
- Username changes update current session only
- Failed authentication attempts tracked

## UI/UX Design

### Security Settings Page Layout
```
┌─────────────────────────────────────┐
│ ← Privacidad y Seguridad           │
├─────────────────────────────────────┤
│                                     │
│ 👤 Información de Cuenta            │
│ ┌─────────────────────────────────┐ │
│ │ Usuario: [current_username]     │ │
│ │                    [Editar] ── │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 🔒 Seguridad                        │
│ ┌─────────────────────────────────┐ │
│ │ Contraseña: ••••••••••••       │ │
│ │                   [Cambiar] ── │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ℹ️  Última actualización: hace 2 días │
│                                     │
└─────────────────────────────────────┘
```

### Username Edit Modal
```
┌─────────────────────────────────────┐
│ Cambiar Nombre de Usuario      [×]  │
├─────────────────────────────────────┤
│                                     │
│ Usuario actual: john_doe            │
│                                     │
│ Nuevo usuario:                      │
│ ┌─────────────────────────────────┐ │
│ │ [new_username_input]            │ │
│ └─────────────────────────────────┘ │
│ ⚠️ Error message (if any)            │
│                                     │
│ • 3-30 caracteres                   │
│ • Solo letras, números y _          │
│ • Debe ser único                    │
│                                     │
│           [Cancelar] [Guardar]      │
└─────────────────────────────────────┘
```

### Password Change Modal
```
┌─────────────────────────────────────┐
│ Cambiar Contraseña             [×]  │
├─────────────────────────────────────┤
│                                     │
│ Contraseña actual:                  │
│ ┌─────────────────────────────────┐ │
│ │ [current_password] 👁️           │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Nueva contraseña:                   │
│ ┌─────────────────────────────────┐ │
│ │ [new_password] 👁️               │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Confirmar contraseña:               │
│ ┌─────────────────────────────────┐ │
│ │ [confirm_password] 👁️           │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Requisitos:                         │
│ ✓ Al menos 8 caracteres             │
│ ✓ Una letra mayúscula               │
│ ✓ Una letra minúscula               │
│ ✓ Un número                         │
│                                     │
│ ⚠️ Cerrarás sesión automáticamente   │
│                                     │
│           [Cancelar] [Cambiar]      │
└─────────────────────────────────────┘
```

## Implementation Notes

### Progressive Enhancement
1. **Phase 1**: Basic username/password change functionality
2. **Phase 2**: Enhanced validation and security features
3. **Phase 3**: Advanced security options (2FA, security questions)

### Accessibility
- Proper ARIA labels for form fields
- Screen reader announcements for validation errors
- Keyboard navigation support
- High contrast mode compatibility

### Performance
- Debounced username availability checking
- Lazy loading of security settings page
- Optimistic UI updates where appropriate
- Minimal API calls through caching

### Responsive Design
- Mobile-first approach
- Touch-friendly buttons and inputs
- Proper spacing for different screen sizes
- Landscape/portrait orientation support