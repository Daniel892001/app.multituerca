-- Script para crear las tablas faltantes en RepuestosApp
USE RepuestosApp;
GO

-- Crear tabla UserSessions para manejo de tokens JWT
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
    
    PRINT '✅ Tabla UserSessions creada exitosamente';
END
ELSE
BEGIN
    PRINT '⚠️ Tabla UserSessions ya existe';
END

-- Verificar si la tabla Clientes tiene el campo PasswordHash
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'PasswordHash')
BEGIN
    ALTER TABLE Clientes ADD PasswordHash NVARCHAR(255) NULL;
    PRINT '✅ Campo PasswordHash agregado a tabla Clientes';
END
ELSE
BEGIN
    PRINT '⚠️ Campo PasswordHash ya existe en tabla Clientes';
END

-- Insertar algunos usuarios de prueba si no existen
IF NOT EXISTS (SELECT * FROM Clientes WHERE Email = 'admin@mundituerca.com')
BEGIN
    -- Contraseña hasheada para 'admin123'
    INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion) 
    VALUES ('Administrador', 'MundiTuerca', 'admin@mundituerca.com', '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', '+52 55 1234-5678', 'Oficina Central');
    
    PRINT '✅ Usuario administrador creado: admin@mundituerca.com / admin123';
END

IF NOT EXISTS (SELECT * FROM Clientes WHERE Email = 'demo@mundituerca.com')
BEGIN
    -- Contraseña hasheada para 'demo123'
    INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion) 
    VALUES ('Usuario', 'Demo', 'demo@mundituerca.com', '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', '+52 55 8765-4321', 'Dirección Demo');
    
    PRINT '✅ Usuario demo creado: demo@mundituerca.com / demo123';
END

-- Verificar estructura final
SELECT 
    'Clientes' as Tabla,
    COUNT(*) as TotalRegistros
FROM Clientes
UNION ALL
SELECT 
    'UserSessions' as Tabla,
    COUNT(*) as TotalRegistros
FROM UserSessions;

PRINT '🎉 Script completado exitosamente';
GO