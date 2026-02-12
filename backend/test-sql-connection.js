const sql = require('mssql');
require('dotenv').config();

async function testConnection() {
    console.log('🔍 Probando diferentes configuraciones de SQL Server...');
    
    // Configuraciones a probar
    const configs = [
        {
            name: 'Configuración actual (.env)',
            config: {
                server: process.env.DB_SERVER || 'localhost\\SERVER1',
                port: parseInt(process.env.DB_PORT) || 1433,
                database: process.env.DB_DATABASE || 'RepuestosApp',
                user: process.env.DB_USER || 'sa',
                password: process.env.DB_PASSWORD || 'A.1850623685',
                options: {
                    encrypt: process.env.DB_ENCRYPT === 'true',
                    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true'
                }
            }
        },
        {
            name: 'Sin instancia nombrada',
            config: {
                server: 'localhost',
                port: 1433,
                database: 'RepuestosApp',
                user: 'sa',
                password: 'A.1850623685',
                options: {
                    encrypt: false,
                    trustServerCertificate: true
                }
            }
        },
        {
            name: 'Con autenticación Windows',
            config: {
                server: 'localhost\\SERVER1',
                port: 1433,
                database: 'RepuestosApp',
                options: {
                    encrypt: false,
                    trustServerCertificate: true,
                    trustedConnection: true
                }
            }
        },
        {
            name: 'Conexión a master',
            config: {
                server: 'localhost\\SERVER1',
                port: 1433,
                database: 'master',
                user: 'sa',
                password: 'A.1850623685',
                options: {
                    encrypt: false,
                    trustServerCertificate: true
                }
            }
        }
    ];

    for (const { name, config } of configs) {
        console.log(`\n📋 Probando: ${name}`);
        console.log(`   Servidor: ${config.server}`);
        console.log(`   Base de datos: ${config.database}`);
        console.log(`   Usuario: ${config.user || 'Windows Auth'}`);
        
        try {
            const pool = new sql.ConnectionPool(config);
            await pool.connect();
            console.log('✅ Conexión exitosa!');
            
            // Probar una consulta simple
            const result = await pool.request().query('SELECT @@VERSION as version');
            console.log('✅ Query exitosa!');
            console.log(`   Versión SQL Server: ${result.recordset[0].version.split('\n')[0]}`);
            
            // Listar bases de datos
            try {
                const dbResult = await pool.request().query('SELECT name FROM sys.databases WHERE name = \'RepuestosApp\'');
                if (dbResult.recordset.length > 0) {
                    console.log('✅ Base de datos RepuestosApp encontrada!');
                } else {
                    console.log('⚠️  Base de datos RepuestosApp no encontrada');
                }
            } catch (dbError) {
                console.log('⚠️  No se pudo verificar la base de datos:', dbError.message);
            }
            
            await pool.close();
            console.log('🎉 Esta configuración funciona!');
            return config;
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
    }
    
    console.log('\n❌ Ninguna configuración funcionó');
    return null;
}

testConnection().then(workingConfig => {
    if (workingConfig) {
        console.log('\n🔧 Configuración que funciona:');
        console.log(JSON.stringify(workingConfig, null, 2));
    } else {
        console.log('\n💡 Sugerencias:');
        console.log('1. Verifica que SQL Server esté ejecutándose');
        console.log('2. Verifica el nombre de la instancia (SERVER1)');
        console.log('3. Verifica las credenciales del usuario sa');
        console.log('4. Considera usar autenticación Windows');
        console.log('5. Verifica que el puerto 1433 esté abierto');
    }
}).catch(console.error);