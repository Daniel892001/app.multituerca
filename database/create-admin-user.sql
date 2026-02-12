-- Script para crear tabla usuarios y administrador inicial
-- MundiTuerca - Sistema de Usuarios y Administrador

USE RepuestosApp;
GO

-- Verificar si existe la tabla Users, si no, crearla
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
BEGIN
    -- Crear tabla de Roles primero si no existe (usando estructura existente)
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

    -- Crear tabla Users
    CREATE TABLE Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Email NVARCHAR(255) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        Name NVARCHAR(255) NOT NULL,
        Phone NVARCHAR(20),
        RoleId INT NOT NULL,
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (RoleId) REFERENCES Roles(RoleID)
    );
    
    -- Crear índices
    CREATE INDEX IX_Users_Email ON Users(Email);
    CREATE INDEX IX_Users_RoleId ON Users(RoleId);
    
    PRINT '✅ Tabla Users creada';
END
ELSE
BEGIN
    PRINT '⚠️ Tabla Users ya existe';
END

-- Insertar roles si no existen (usando nombres de columnas correctos)
IF NOT EXISTS (SELECT * FROM Roles WHERE RoleName = 'admin')
BEGIN
    INSERT INTO Roles (RoleName, Description, Permissions) VALUES 
    ('admin', 'Administrador del sistema', '{"users": "full", "products": "full", "orders": "full", "reports": "full", "settings": "full"}'),
    ('empleado', 'Empleado de la empresa', '{"users": "read", "products": "full", "orders": "full", "reports": "read", "settings": "none"}'),
    ('cliente', 'Cliente regular', '{"users": "own", "products": "read", "orders": "own", "reports": "none", "settings": "none"}');
    PRINT '✅ Roles insertados';
END
ELSE
BEGIN
    PRINT '⚠️ Roles ya existen';
END

-- Crear usuario administrador si no existe
IF NOT EXISTS (SELECT * FROM Users WHERE Email = 'admin@mundituerca.com')
BEGIN
    DECLARE @AdminRoleId INT = (SELECT RoleID FROM Roles WHERE RoleName = 'admin');
    
    -- Contraseña hasheada para 'admin123' usando bcrypt
    INSERT INTO Users (Email, PasswordHash, Name, Phone, RoleId, IsActive) 
    VALUES (
        'admin@mundituerca.com',
        '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa',
        'Administrador MundiTuerca',
        '+593 99 999-9999',
        @AdminRoleId,
        1
    );
    
    PRINT '✅ Usuario administrador creado exitosamente';
    PRINT '� Email:s admin@mundituerca.com';
    PRINT '🔑 Contraseña: admin123';
END
ELSE
BEGIN
    PRINT '⚠️ Usuario administrador ya existe';
END

-- Crear tabla UserSessions si no existe (para JWT tokens)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='UserSessions' AND xtype='U')
BEGIN
    CREATE TABLE UserSessions (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL,
        Token NVARCHAR(500) NOT NULL,
        ExpiresAt DATETIME2 NOT NULL,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (UserId) REFERENCES Users(Id)
    );
    
    CREATE INDEX IX_UserSessions_UserId ON UserSessions(UserId);
    CREATE INDEX IX_UserSessions_Token ON UserSessions(Token);
    
    PRINT '✅ Tabla UserSessions creada';
END

-- Mostrar resumen
PRINT '';
PRINT '📊 RESUMEN DEL SISTEMA:';
SELECT 'Roles' as Tabla, COUNT(*) as Total FROM Roles
UNION ALL
SELECT 'Users' as Tabla, COUNT(*) as Total FROM Users
UNION ALL
SELECT 'UserSessions' as Tabla, COUNT(*) as Total FROM UserSessions;

PRINT '';
PRINT '👤 USUARIOS CREADOS:';
SELECT 
    u.Id,
    u.Email,
    u.Name,
    r.RoleName as Role,
    u.IsActive,
    u.CreatedAt
FROM Users u
INNER JOIN Roles r ON u.RoleId = r.RoleID;

PRINT '';
PRINT '🎉 Sistema de usuarios configurado exitosamente!';
GO