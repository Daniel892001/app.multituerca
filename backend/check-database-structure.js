const sql = require('mssql');
require('dotenv').config({ path: 'backend/.env' });

const config = {
    server: process.env.DB_SERVER || 'localhost\\SERVER1',
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE || 'RepuestosApp',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false,
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true
    }
};

async function checkDatabaseStructure() {
    console.log('🔍 Verificando estructura de la base de datos...');
    
    try {
        const pool = new sql.ConnectionPool(config);
        await pool.connect();
        console.log('✅ Conectado a la base de datos RepuestosApp');
        
        // Verificar tablas existentes
        console.log('\n📋 Verificando tablas existentes...');
        const tablesResult = await pool.request().query(`
            SELECT TABLE_NAME, TABLE_TYPE 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE'
            ORDER BY TABLE_NAME
        `);
        
        if (tablesResult.recordset.length > 0) {
            console.log('✅ Tablas encontradas:');
            tablesResult.recordset.forEach(table => {
                console.log(`   - ${table.TABLE_NAME}`);
            });
        } else {
            console.log('⚠️  No se encontraron tablas en la base de datos');
        }
        
        // Verificar tabla de usuarios/clientes
        console.log('\n👥 Verificando tabla de usuarios...');
        const userTableCheck = await pool.request().query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_NAME IN ('Clientes', 'Users', 'usuarios')
        `);
        
        if (userTableCheck.recordset.length > 0) {
            const tableName = userTableCheck.recordset[0].TABLE_NAME;
            console.log(`✅ Tabla de usuarios encontrada: ${tableName}`);
            
            // Verificar estructura de la tabla
            const columnsResult = await pool.request().query(`
                SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_NAME = '${tableName}'
                ORDER BY ORDINAL_POSITION
            `);
            
            console.log(`📋 Estructura de la tabla ${tableName}:`);
            columnsResult.recordset.forEach(column => {
                console.log(`   - ${column.COLUMN_NAME} (${column.DATA_TYPE}) ${column.IS_NULLABLE === 'NO' ? 'NOT NULL' : 'NULL'}`);
            });
            
            // Verificar si hay usuarios
            const userCountResult = await pool.request().query(`SELECT COUNT(*) as count FROM ${tableName}`);
            console.log(`👤 Total de usuarios: ${userCountResult.recordset[0].count}`);
            
            // Verificar usuario administrador
            const adminCheck = await pool.request().query(`
                SELECT TOP 5 Email, Nombre, Apellido, Role 
                FROM ${tableName} 
                WHERE Role = 'admin' OR Email LIKE '%admin%'
            `);
            
            if (adminCheck.recordset.length > 0) {
                console.log('👑 Usuarios administradores encontrados:');
                adminCheck.recordset.forEach(admin => {
                    console.log(`   - ${admin.Email} (${admin.Nombre} ${admin.Apellido}) - Role: ${admin.Role}`);
                });
            } else {
                console.log('⚠️  No se encontraron usuarios administradores');
            }
            
        } else {
            console.log('❌ No se encontró tabla de usuarios');
        }
        
        // Verificar tabla de solicitudes de registro
        console.log('\n📝 Verificando tabla de solicitudes...');
        const requestTableCheck = await pool.request().query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_NAME IN ('RegistrationRequests', 'SolicitudesRegistro', 'requests')
        `);
        
        if (requestTableCheck.recordset.length > 0) {
            const tableName = requestTableCheck.recordset[0].TABLE_NAME;
            console.log(`✅ Tabla de solicitudes encontrada: ${tableName}`);
            
            const requestCountResult = await pool.request().query(`SELECT COUNT(*) as count FROM ${tableName}`);
            console.log(`📋 Total de solicitudes: ${requestCountResult.recordset[0].count}`);
        } else {
            console.log('⚠️  No se encontró tabla de solicitudes de registro');
        }
        
        await pool.close();
        console.log('\n✅ Verificación completada');
        
    } catch (error) {
        console.error('❌ Error verificando base de datos:', error.message);
    }
}

checkDatabaseStructure();