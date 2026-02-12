-- Paso 1: Crear tablas básicas
USE RepuestosApp;
GO

-- Crear tabla de Roles
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Roles' AND xtype='U')
BEGIN
    CREATE TABLE Roles (
        RoleID INT IDENTITY(1,1) PRIMARY KEY,
        RoleName NVARCHAR(50) NOT NULL UNIQUE,
        Description NVARCHAR(255),
        Permissions NVARCHAR(MAX),
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE()
    );
    PRINT '✅ Tabla Roles creada';
END
ELSE
BEGIN
    PRINT '⚠️ Tabla Roles ya existe';
END

-- Insertar roles predefinidos
IF NOT EXISTS (SELECT * FROM Roles WHERE RoleName = 'admin')
BEGIN
    INSERT INTO Roles (RoleName, Description, Permissions) VALUES 
    ('admin', 'Administrador del sistema', '{"users": "full", "products": "full", "orders": "full", "reports": "full", "settings": "full"}'),
    ('empleado', 'Empleado de la empresa', '{"users": "read", "products": "full", "orders": "full", "reports": "read", "settings": "none"}'),
    ('cliente', 'Cliente regular', '{"users": "own", "products": "read", "orders": "own", "reports": "none", "settings": "none"}');
    PRINT '✅ Roles predefinidos insertados';
END
ELSE
BEGIN
    PRINT '⚠️ Roles ya existen';
END

-- Crear tabla de Solicitudes de Registro
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='RegistrationRequests' AND xtype='U')
BEGIN
    CREATE TABLE RegistrationRequests (
        RequestID INT IDENTITY(1,1) PRIMARY KEY,
        Nombre NVARCHAR(100) NOT NULL,
        Apellido NVARCHAR(100),
        Email NVARCHAR(150) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        Telefono NVARCHAR(20),
        Direccion NVARCHAR(255),
        RequestedRole NVARCHAR(50) NOT NULL,
        Justification NVARCHAR(500),
        Status NVARCHAR(20) DEFAULT 'pending',
        RequestedAt DATETIME2 DEFAULT GETDATE(),
        ReviewedAt DATETIME2 NULL,
        ReviewedBy INT NULL,
        ReviewComments NVARCHAR(500)
    );
    PRINT '✅ Tabla RegistrationRequests creada';
END
ELSE
BEGIN
    PRINT '⚠️ Tabla RegistrationRequests ya existe';
END

-- Crear tabla UserSessions
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='UserSessions' AND xtype='U')
BEGIN
    CREATE TABLE UserSessions (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL,
        Token NVARCHAR(500) NOT NULL,
        ExpiresAt DATETIME2 NOT NULL,
        CreatedAt DATETIME2 DEFAULT GETDATE()
    );
    
    CREATE INDEX IX_UserSessions_UserId ON UserSessions(UserId);
    CREATE INDEX IX_UserSessions_Token ON UserSessions(Token);
    CREATE INDEX IX_UserSessions_ExpiresAt ON UserSessions(ExpiresAt);
    
    PRINT '✅ Tabla UserSessions creada';
END
ELSE
BEGIN
    PRINT '⚠️ Tabla UserSessions ya existe';
END

PRINT '🎉 Paso 1 completado - Tablas básicas creadas';
GO