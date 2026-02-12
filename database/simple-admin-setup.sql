-- Script simple para crear administrador usando tabla Clientes existente
USE RepuestosApp;
GO

-- Verificar que existe la tabla Clientes
IF EXISTS (SELECT * FROM sysobjects WHERE name='Clientes' AND xtype='U')
BEGIN
    PRINT '✅ Tabla Clientes encontrada';
    
    -- Crear tabla Roles si no existe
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
    
    -- Insertar roles si no existen
    IF NOT EXISTS (SELECT * FROM Roles WHERE RoleName = 'admin')
    BEGIN
        INSERT INTO Roles (RoleName, Description, Permissions) VALUES 
        ('admin', 'Administrador del sistema', '{"users": "full", "products": "full", "orders": "full", "reports": "full", "settings": "full"}'),
        ('empleado', 'Empleado de la empresa', '{"users": "read", "products": "full", "orders": "full", "reports": "read", "settings": "none"}'),
        ('cliente', 'Cliente regular', '{"users": "own", "products": "read", "orders": "own", "reports": "none", "settings": "none"}');
        PRINT '✅ Roles insertados';
    END
    
    -- Agregar campo RoleID a Clientes si no existe
    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'RoleID')
    BEGIN
        ALTER TABLE Clientes ADD RoleID INT NULL;
        PRINT '✅ Campo RoleID agregado a Clientes';
    END
    
    -- Agregar campo IsActive a Clientes si no existe
    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'IsActive')
    BEGIN
        ALTER TABLE Clientes ADD IsActive BIT DEFAULT 1;
        PRINT '✅ Campo IsActive agregado a Clientes';
    END
    
    -- Crear administrador si no existe
    IF NOT EXISTS (SELECT * FROM Clientes WHERE Email = 'admin@mundituerca.com')
    BEGIN
        DECLARE @AdminRoleID INT = (SELECT RoleID FROM Roles WHERE RoleName = 'admin');
        
        -- Insertar administrador con rol asignado
        INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion, RoleID, IsActive) 
        VALUES (
            'Administrador',
            'Sistema',
            'admin@mundituerca.com',
            '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa',
            '+593 99 999-9999',
            'Oficina Principal',
            @AdminRoleID,
            1
        );
        
        PRINT '✅ Usuario administrador creado exitosamente';
        PRINT '📧 Email: admin@mundituerca.com';
        PRINT '🔑 Contraseña: admin123';
    END
    ELSE
    BEGIN
        -- Si el usuario existe pero no tiene rol, asignárselo
        DECLARE @ExistingUserRoleID INT = (SELECT RoleID FROM Clientes WHERE Email = 'admin@mundituerca.com');
        IF @ExistingUserRoleID IS NULL
        BEGIN
            DECLARE @AdminRoleID2 INT = (SELECT RoleID FROM Roles WHERE RoleName = 'admin');
            UPDATE Clientes 
            SET RoleID = @AdminRoleID2, IsActive = 1 
            WHERE Email = 'admin@mundituerca.com';
            PRINT '✅ Rol de administrador asignado al usuario existente';
        END
        ELSE
        BEGIN
            PRINT '⚠️ Usuario administrador ya existe con rol asignado';
        END
    END
    
    -- Mostrar todos los usuarios con email admin
    PRINT '';
    PRINT '👤 USUARIOS ADMINISTRADORES:';
    SELECT 
        ClienteID,
        Email,
        Nombre + ' ' + ISNULL(Apellido, '') as NombreCompleto,
        Telefono,
        FechaRegistro
    FROM Clientes 
    WHERE Email LIKE '%admin%';
    
END
ELSE
BEGIN
    PRINT '❌ Tabla Clientes no encontrada';
    PRINT 'Verifica que estés conectado a la base de datos correcta';
END

PRINT '';
PRINT '🎉 Configuración completada!';
GO