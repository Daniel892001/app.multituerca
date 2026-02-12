const database = require('./config/database');
require('dotenv').config();

async function testConnection() {
    console.log('🔍 Probando conexión a SQL Server...');
    console.log(`📍 Servidor: ${process.env.DB_SERVER}`);
    console.log(`🗄️  Base de datos: ${process.env.DB_DATABASE}`);
    console.log(`👤 Usuario: ${process.env.DB_USER}`);
    
    try {
        // Probar conexión básica
        console.log('\n1️⃣ Probando conexión básica...');
        const result = await database.query('SELECT @@VERSION as version, DB_NAME() as database_name, GETDATE() as server_time');
        console.log('✅ Conexión exitosa!');
        console.log('📊 Información del servidor:');
        console.log(`   - Versión: ${result.recordset[0].version.split('\n')[0]}`);
        console.log(`   - Base de datos: ${result.recordset[0].database_name}`);
        console.log(`   - Fecha/Hora: ${result.recordset[0].server_time}`);

        // Verificar si existen las tablas necesarias
        console.log('\n2️⃣ Verificando estructura de la base de datos...');
        const tablesResult = await database.query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE' 
            ORDER BY TABLE_NAME
        `);
        
        const tables = tablesResult.recordset.map(row => row.TABLE_NAME);
        console.log('📋 Tablas encontradas:', tables);

        // Verificar tablas específicas que necesitamos
        const requiredTables = ['Users', 'Roles', 'Products', 'Categories', 'Orders'];
        const missingTables = requiredTables.filter(table => !tables.includes(table));
        
        if (missingTables.length > 0) {
            console.log('⚠️  Tablas faltantes:', missingTables);
            console.log('💡 Necesitas ejecutar el script de creación de tablas');
        } else {
            console.log('✅ Todas las tablas necesarias están presentes');
            
            // Verificar datos de prueba
            console.log('\n3️⃣ Verificando datos de prueba...');
            
            try {
                const usersResult = await database.query('SELECT COUNT(*) as count FROM Users');
                console.log(`👥 Usuarios en la base de datos: ${usersResult.recordset[0].count}`);
                
                const rolesResult = await database.query('SELECT COUNT(*) as count FROM Roles');
                console.log(`🔐 Roles en la base de datos: ${rolesResult.recordset[0].count}`);
                
                if (usersResult.recordset[0].count === 0) {
                    console.log('⚠️  No hay usuarios de prueba. Considera agregar algunos usuarios.');
                }
            } catch (error) {
                console.log('⚠️  Error verificando datos:', error.message);
            }
        }

        console.log('\n✅ Prueba de conexión completada exitosamente!');
        
    } catch (error) {
        console.error('\n❌ Error de conexión:', error.message);
        console.log('\n🔧 Posibles soluciones:');
        console.log('   1. Verifica que SQL Server esté ejecutándose');
        console.log('   2. Confirma las credenciales en el archivo .env');
        console.log('   3. Verifica que la base de datos RepuestosApp exista');
        console.log('   4. Confirma que el usuario tenga permisos');
        console.log('   5. Verifica la configuración de red de SQL Server');
    } finally {
        await database.disconnect();
        process.exit(0);
    }
}

testConnection();