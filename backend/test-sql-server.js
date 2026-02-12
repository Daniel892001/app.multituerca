const sql = require('mssql');
require('dotenv').config();

console.log('🔍 Probando diferentes configuraciones de conexión...\n');

// Configuración 1: Con instancia nombrada
const config1 = {
    server: 'DESKTOP-BKAV01U\\SERVER1',
    database: 'RepuestosApp',
    user: 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectionTimeout: 60000,
        requestTimeout: 60000,
        instanceName: 'SERVER1'
    }
};

// Configuración 2: Solo con servidor principal
const config2 = {
    server: 'DESKTOP-BKAV01U',
    port: 1433,
    database: 'RepuestosApp',
    user: 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectionTimeout: 60000,
        requestTimeout: 60000
    }
};

// Configuración 3: Con localhost
const config3 = {
    server: 'localhost\\SERVER1',
    database: 'RepuestosApp',
    user: 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectionTimeout: 60000,
        requestTimeout: 60000,
        instanceName: 'SERVER1'
    }
};

// Configuración 4: Solo localhost con puerto
const config4 = {
    server: 'localhost',
    port: 1433,
    database: 'RepuestosApp',
    user: 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectionTimeout: 60000,
        requestTimeout: 60000
    }
};

async function testConnection(config, name) {
    console.log(`\n📡 Probando ${name}...`);
    console.log(`   Servidor: ${config.server}${config.port ? ':' + config.port : ''}`);
    console.log(`   Base de datos: ${config.database}`);
    console.log(`   Usuario: ${config.user}`);
    
    try {
        const pool = await sql.connect(config);
        console.log(`✅ ${name} - ¡CONEXIÓN EXITOSA!`);
        
        // Probar una query simple
        const result = await pool.request().query('SELECT @@VERSION as version');
        console.log(`   Versión SQL Server: ${result.recordset[0].version.split('\n')[0]}`);
        
        await pool.close();
        return true;
    } catch (error) {
        console.log(`❌ ${name} - Error: ${error.message}`);
        return false;
    }
}

async function runTests() {
    console.log('🚀 Iniciando pruebas de conexión a SQL Server...\n');
    
    const configs = [
        { config: config1, name: 'Instancia nombrada (DESKTOP-BKAV01U\\SERVER1)' },
        { config: config2, name: 'Servidor principal con puerto (DESKTOP-BKAV01U:1433)' },
        { config: config3, name: 'Localhost con instancia (localhost\\SERVER1)' },
        { config: config4, name: 'Localhost con puerto (localhost:1433)' }
    ];
    
    let successCount = 0;
    
    for (const { config, name } of configs) {
        const success = await testConnection(config, name);
        if (success) {
            successCount++;
            console.log(`\n🎉 ¡Configuración exitosa encontrada! Usa esta configuración en tu .env`);
            break;
        }
        
        // Esperar un poco entre intentos
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    if (successCount === 0) {
        console.log('\n❌ Ninguna configuración funcionó. Posibles soluciones:');
        console.log('1. Verifica que SQL Server esté ejecutándose');
        console.log('2. Verifica que SQL Server Browser esté ejecutándose');
        console.log('3. Verifica que TCP/IP esté habilitado en SQL Server Configuration Manager');
        console.log('4. Verifica que el puerto 1433 esté abierto');
        console.log('5. Verifica las credenciales de usuario');
    }
    
    process.exit(0);
}

runTests().catch(console.error);