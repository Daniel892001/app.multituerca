const sql = require('mssql');
require('dotenv').config();

const config = {
    server: process.env.DB_SERVER || 'localhost\\SERVER1',
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE || 'RepuestosApp',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false,
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
        enableArithAbort: true,
        connectionTimeout: 60000,
        requestTimeout: 60000
    }
};

async function testSimpleQuery() {
    try {
        console.log('🔍 Probando conexión simple...');
        console.log('Configuración:', {
            server: config.server,
            database: config.database,
            user: config.user,
            password: config.password ? '***' : 'NO PASSWORD'
        });
        
        const pool = await sql.connect(config);
        console.log('✅ Conectado exitosamente');
        
        // Probar query simple
        const result = await pool.request().query('SELECT TOP 5 * FROM Productos');
        console.log('📦 Productos encontrados:', result.recordset.length);
        console.table(result.recordset);
        
        await pool.close();
        console.log('✅ Conexión cerrada');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Detalles:', error);
    }
}

testSimpleQuery();