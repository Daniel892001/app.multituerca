-- Script para crear sistema completo de roles y solicitudes
USE RepuestosApp;
GO

-- Crear tabla de Roles de aplicación
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Roles' AND xtype='U')
BEGIN
    CREATE TABLE Roles (
        RoleID INT IDENTITY(1,1) PRIMARY KEY,
        RoleName NVARCHAR(50) NOT NULL UNIQUE,
        Description NVARCHAR(255),
        Permissions NVARCHAR(MAX), -- JSON con permisos específicos
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE()
    );
    PRINT '✅ Tabla Roles creada';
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
        RequestedRole NVARCHAR(50) NOT NULL, -- 'cliente', 'empleado', 'admin'
        Justification NVARCHAR(500), -- Justificación para empleados
        Status NVARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
        RequestedAt DATETIME2 DEFAULT GETDATE(),
        ReviewedAt DATETIME2 NULL,
        ReviewedBy INT NULL, -- ID del admin que revisó
        ReviewComments NVARCHAR(500),
        FOREIGN KEY (ReviewedBy) REFERENCES Clientes(ClienteID)
    );
    PRINT '✅ Tabla RegistrationRequests creada';
END

-- Agregar campo RoleID a tabla Clientes si no existe
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'RoleID')
BEGIN
    ALTER TABLE Clientes ADD RoleID INT NULL;
    PRINT '✅ Campo RoleID agregado a Clientes';
END

-- Agregar campo IsActive a tabla Clientes si no existe
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'IsActive')
BEGIN
    ALTER TABLE Clientes ADD IsActive BIT DEFAULT 1;
    PRINT '✅ Campo IsActive agregado a Clientes';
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

-- Crear usuario administrador inicial si no existe
IF NOT EXISTS (SELECT * FROM Clientes WHERE Email = 'admin@mundituerca.com')
BEGIN
    -- Primero verificar que los campos existan
    IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'RoleID')
       AND EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'IsActive')
    BEGIN
        DECLARE @AdminRoleID INT = (SELECT RoleID FROM Roles WHERE RoleName = 'admin');
        
        -- Contraseña hasheada para 'admin123'
        INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion, RoleID, IsActive) 
        VALUES ('Administrador', 'Sistema', 'admin@mundituerca.com', 
                '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', 
                '+593 99 999-9999', 'Oficina Principal', @AdminRoleID, 1);
        
        PRINT '✅ Usuario administrador creado: admin@mundituerca.com / admin123';
    END
    ELSE
    BEGIN
        -- Insertar sin los campos nuevos primero
        INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion) 
        VALUES ('Administrador', 'Sistema', 'admin@mundituerca.com', 
                '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', 
                '+593 99 999-9999', 'Oficina Principal');
        
        PRINT '✅ Usuario administrador creado (sin roles aún): admin@mundituerca.com / admin123';
    END
END

-- Crear tabla UserSessions si no existe
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='UserSessions' AND xtype='U')
BEGIN
    CREATE TABLE UserSessions (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL,
        Token NVARCHAR(500) NOT NULL,
        ExpiresAt DATETIME2 NOT NULL,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (UserId) REFERENCES Clientes(ClienteID)
    );
    
    CREATE INDEX IX_UserSessions_UserId ON UserSessions(UserId);
    CREATE INDEX IX_UserSessions_Token ON UserSessions(Token);
    CREATE INDEX IX_UserSessions_ExpiresAt ON UserSessions(ExpiresAt);
    
    PRINT '✅ Tabla UserSessions creada';
END

-- Crear índices para mejor rendimiento
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Clientes_Email')
BEGIN
    CREATE INDEX IX_Clientes_Email ON Clientes(Email);
    PRINT '✅ Índice en Clientes.Email creado';
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_RegistrationRequests_Status')
BEGIN
    CREATE INDEX IX_RegistrationRequests_Status ON RegistrationRequests(Status);
    PRINT '✅ Índice en RegistrationRequests.Status creado';
END

-- Agregar foreign key constraint
IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Clientes_Roles')
BEGIN
    ALTER TABLE Clientes ADD CONSTRAINT FK_Clientes_Roles 
    FOREIGN KEY (RoleID) REFERENCES Roles(RoleID);
    PRINT '✅ Foreign key Clientes -> Roles creada';
END

-- Mostrar resumen del sistema creado
SELECT 'Roles' as Tabla, COUNT(*) as Registros FROM Roles
UNION ALL
SELECT 'Clientes' as Tabla, COUNT(*) as Registros FROM Clientes
UNION ALL
SELECT 'RegistrationRequests' as Tabla, COUNT(*) as Registros FROM RegistrationRequests
UNION ALL
SELECT 'UserSessions' as Tabla, COUNT(*) as Registros FROM UserSessions;

PRINT '🎉 Sistema de roles y solicitudes creado exitosamente';
GO