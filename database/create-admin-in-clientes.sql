-- Script alternativo para crear administrador en tabla Clientes existente
-- MundiTuerca - Administrador en tabla Clientes

USE RepuestosApp;
GO

-- Verificar estructura de tabla Clientes
IF EXISTS (SELECT * FROM sysobjects WHERE name='Clientes' AND xtype='U')
BEGIN
    PRINT '✅ Tabla Clientes encontrada';
    
    -- Agregar campo RoleID si no existe
    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'RoleID')
    BEGIN
        ALTER TABLE Clientes ADD RoleID INT NULL;
        PRINT '✅ Campo RoleID agregado a Clientes';
    END
    
    -- Agregar campo IsActive si no existe
    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'IsActive')
    BEGIN
        ALTER TABLE Clientes ADD IsActive BIT DEFAULT 1;
        PRINT '✅ Campo IsActive agregado a Clientes';
    END
    
    -- Crear tabla de Roles si no existe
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
    
    -- Crear usuario administrador si no existe
    IF NOT EXISTS (SELECT * FROM Clientes WHERE Email = 'admin@mundituerca.com')
    BEGIN
        DECLARE @AdminRoleID INT = (SELECT RoleID FROM Roles WHERE RoleName = 'admin');
        
        -- Contraseña hasheada para 'admin123'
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
        
        PRINT '✅ Usuario administrador creado en tabla Clientes';
        PRINT '📧 Email: admin@mundituerca.com';
        PRINT '🔑 Contraseña: admin123';
    END
    ELSE
    BEGIN
        PRINT '⚠️ Usuario administrador ya existe en Clientes';
    END
    
    -- Agregar foreign key si no existe
    IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Clientes_Roles')
    BEGIN
        ALTER TABLE Clientes ADD CONSTRAINT FK_Clientes_Roles 
        FOREIGN KEY (RoleID) REFERENCES Roles(RoleID);
        PRINT '✅ Foreign key Clientes -> Roles creada';
    END
    
    -- Mostrar usuarios administradores
    PRINT '';
    PRINT '👤 ADMINISTRADORES EN CLIENTES:';
    SELECT 
        c.ClienteID,
        c.Email,
        c.Nombre + ' ' + ISNULL(c.Apellido, '') as NombreCompleto,
        r.RoleName,
        c.IsActive,
        c.FechaRegistro
    FROM Clientes c
    LEFT JOIN Roles r ON c.RoleID = r.RoleID
    WHERE r.RoleName = 'admin' OR c.Email LIKE '%admin%';
    
END
ELSE
BEGIN
    PRINT '❌ Tabla Clientes no encontrada. Usa el script create-admin-user.sql en su lugar.';
END

PRINT '';
PRINT '🎉 Configuración de administrador completada!';
GO