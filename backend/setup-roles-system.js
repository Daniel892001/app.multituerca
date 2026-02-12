const database = require('./config/database');
require('dotenv').config();

async function setupRolesSystem() {
    console.log('🚀 Configurando sistema de roles y solicitudes...\n');
    
    try {
        // Paso 1: Crear tabla Roles
        console.log('1️⃣ Creando tabla Roles...');
        await database.query(`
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
            END
        `);
        console.log('✅ Tabla Roles verificada');

        // Paso 2: Insertar roles predefinidos
        console.log('\n2️⃣ Insertando roles predefinidos...');
        const rolesExist = await database.query("SELECT COUNT(*) as count FROM Roles");
        
        if (rolesExist.recordset[0].count === 0) {
            await database.query(`
                INSERT INTO Roles (RoleName, Description, Permissions) VALUES 
                ('admin', 'Administrador del sistema', '{"users": "full", "products": "full", "orders": "full", "reports": "full", "settings": "full"}'),
                ('empleado', 'Empleado de la empresa', '{"users": "read", "products": "full", "orders": "full", "reports": "read", "settings": "none"}'),
                ('cliente', 'Cliente regular', '{"users": "own", "products": "read", "orders": "own", "reports": "none", "settings": "none"}')
            `);
            console.log('✅ Roles predefinidos insertados');
        } else {
            console.log('⚠️ Roles ya existen');
        }

        // Paso 3: Crear tabla RegistrationRequests
        console.log('\n3️⃣ Creando tabla RegistrationRequests...');
        await database.query(`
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
            END
        `);
        console.log('✅ Tabla RegistrationRequests verificada');

        // Paso 4: Verificar y agregar campos a Clientes
        console.log('\n4️⃣ Verificando campos en tabla Clientes...');
        
        const roleIdExists = await database.query(`
            SELECT COUNT(*) as count 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'RoleID'
        `);
        
        if (roleIdExists.recordset[0].count === 0) {
            await database.query('ALTER TABLE Clientes ADD RoleID INT NULL');
            console.log('✅ Campo RoleID agregado a Clientes');
        } else {
            console.log('⚠️ Campo RoleID ya existe');
        }

        const isActiveExists = await database.query(`
            SELECT COUNT(*) as count 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'IsActive'
        `);
        
        if (isActiveExists.recordset[0].count === 0) {
            await database.query('ALTER TABLE Clientes ADD IsActive BIT DEFAULT 1');
            console.log('✅ Campo IsActive agregado a Clientes');
        } else {
            console.log('⚠️ Campo IsActive ya existe');
        }

        // Paso 5: Actualizar clientes existentes
        console.log('\n5️⃣ Actualizando clientes existentes...');
        await database.query('UPDATE Clientes SET IsActive = 1 WHERE IsActive IS NULL');
        console.log('✅ Clientes marcados como activos');

        // Paso 6: Crear usuario administrador
        console.log('\n6️⃣ Creando usuario administrador...');
        const adminExists = await database.query(`
            SELECT COUNT(*) as count FROM Clientes WHERE Email = 'admin@mundituerca.com'
        `);
        
        if (adminExists.recordset[0].count === 0) {
            const adminRole = await database.query("SELECT RoleID FROM Roles WHERE RoleName = 'admin'");
            const adminRoleId = adminRole.recordset[0].RoleID;
            
            await database.query(`
                INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion, RoleID, IsActive) 
                VALUES ('Administrador', 'Sistema', 'admin@mundituerca.com', 
                        '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', 
                        '+593 99 999-9999', 'Oficina Principal', @adminRoleId, 1)
            `, { adminRoleId });
            
            console.log('✅ Usuario administrador creado: admin@mundituerca.com / admin123');
        } else {
            console.log('⚠️ Usuario administrador ya existe');
        }

        // Paso 7: Crear índices
        console.log('\n7️⃣ Creando índices...');
        try {
            await database.query('CREATE INDEX IX_Clientes_Email ON Clientes(Email)');
            console.log('✅ Índice en Clientes.Email creado');
        } catch (error) {
            if (error.message.includes('already exists')) {
                console.log('⚠️ Índice en Clientes.Email ya existe');
            } else {
                console.log('⚠️ Error creando índice:', error.message);
            }
        }

        try {
            await database.query('CREATE INDEX IX_RegistrationRequests_Status ON RegistrationRequests(Status)');
            console.log('✅ Índice en RegistrationRequests.Status creado');
        } catch (error) {
            if (error.message.includes('already exists')) {
                console.log('⚠️ Índice en RegistrationRequests.Status ya existe');
            } else {
                console.log('⚠️ Error creando índice:', error.message);
            }
        }

        // Mostrar resumen
        console.log('\n📊 Resumen del sistema:');
        const roles = await database.query('SELECT COUNT(*) as count FROM Roles');
        const clientes = await database.query('SELECT COUNT(*) as count FROM Clientes');
        const requests = await database.query('SELECT COUNT(*) as count FROM RegistrationRequests');
        
        console.log(`   - Roles: ${roles.recordset[0].count}`);
        console.log(`   - Clientes: ${clientes.recordset[0].count}`);
        console.log(`   - Solicitudes: ${requests.recordset[0].count}`);

        console.log('\n🎉 Sistema de roles configurado exitosamente!');
        console.log('\n📝 Credenciales de administrador:');
        console.log('   Email: admin@mundituerca.com');
        console.log('   Contraseña: admin123');

    } catch (error) {
        console.error('❌ Error configurando sistema:', error.message);
    } finally {
        await database.disconnect();
        process.exit(0);
    }
}

setupRolesSystem();