-- Paso 2: Modificar tabla Clientes para agregar campos de roles
USE RepuestosApp;
GO

-- Agregar campo RoleID a tabla Clientes
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'RoleID')
BEGIN
    ALTER TABLE Clientes ADD RoleID INT NULL;
    PRINT '✅ Campo RoleID agregado a Clientes';
END
ELSE
BEGIN
    PRINT '⚠️ Campo RoleID ya existe en Clientes';
END

-- Agregar campo IsActive a tabla Clientes
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'IsActive')
BEGIN
    ALTER TABLE Clientes ADD IsActive BIT DEFAULT 1;
    PRINT '✅ Campo IsActive agregado a Clientes';
END
ELSE
BEGIN
    PRINT '⚠️ Campo IsActive ya existe en Clientes';
END

-- Actualizar todos los clientes existentes para que estén activos (solo si el campo existe)
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'IsActive')
BEGIN
    UPDATE Clientes SET IsActive = 1 WHERE IsActive IS NULL;
    PRINT '✅ Clientes existentes marcados como activos';
END

-- Crear foreign key constraint
IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Clientes_Roles')
BEGIN
    ALTER TABLE Clientes ADD CONSTRAINT FK_Clientes_Roles 
    FOREIGN KEY (RoleID) REFERENCES Roles(RoleID);
    PRINT '✅ Foreign key Clientes -> Roles creada';
END
ELSE
BEGIN
    PRINT '⚠️ Foreign key ya existe';
END

-- Crear índices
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

PRINT '🎉 Paso 2 completado - Tabla Clientes modificada';
GO