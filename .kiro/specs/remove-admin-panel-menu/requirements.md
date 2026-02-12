# Requirements Document

## Introduction

El usuario quiere eliminar la sección "Panel de Administrador" del menú de perfil de usuario. Esta sección actualmente aparece en el menú de perfil y permite a los administradores acceder a funcionalidades administrativas. El objetivo es remover esta opción del menú de perfil para simplificar la interfaz.

## Requirements

### Requirement 1

**User Story:** Como usuario de la aplicación, quiero que se elimine la opción "Panel de Administrador" del menú de perfil, para que la interfaz sea más limpia y simple.

#### Acceptance Criteria

1. WHEN un usuario accede a la página de perfil THEN no debe ver la opción "Panel de Administrador" en el menú
2. WHEN un administrador accede a la página de perfil THEN tampoco debe ver la opción "Panel de Administrador" en el menú
3. IF existe código relacionado con la navegación al panel de administrador desde el perfil THEN debe ser removido o comentado
4. WHEN se remueva la opción del menú THEN la funcionalidad del panel de administrador debe seguir siendo accesible por otras rutas

### Requirement 2

**User Story:** Como desarrollador, quiero limpiar el código relacionado con la navegación al panel de administrador desde el perfil, para mantener el código limpio y sin funcionalidades no utilizadas.

#### Acceptance Criteria

1. WHEN se revise el código del perfil THEN no debe haber métodos no utilizados relacionados con navegación al panel de administrador
2. IF existe el método goToAdmin() y no se usa THEN debe ser removido
3. WHEN se limpie el código THEN no debe afectar otras funcionalidades del perfil
4. IF hay imports no utilizados relacionados THEN deben ser removidos