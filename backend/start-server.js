const database = require('./config/database');

async function waitForDatabase() {
    const maxRetries = 30;
    const retryDelay = 2000; // 2 segundos
    
    console.log('🔄 Esperando conexión a la base de datos...');
    
    for (let i = 0; i < maxRetries; i++) {
        try {
            await database.connect();
            console.log('✅ Base de datos conectada exitosamente');
            return true;
        } catch (error) {
            console.log(`⏳ Intento ${i + 1}/${maxRetries} - Base de datos no disponible, reintentando en ${retryDelay/1000}s...`);
            
            if (i === maxRetries - 1) {
                console.error('❌ No se pudo conectar a la base de datos después de', maxRetries, 'intentos');
                throw error;
            }
            
            await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
    }
}

async function startServer() {
    try {
        // Esperar a que la base de datos esté disponible
        await waitForDatabase();
        
        // Verificar que las tablas existan
        console.log('🔍 Verificando estructura de base de datos...');
        
        const tablesResult = await database.query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE' 
            AND TABLE_NAME IN ('Orders', 'OrderItems', 'Products', 'Users', 'Addresses', 'Roles', 'Categories')
            ORDER BY TABLE_NAME
        `);
        
        const tables = tablesResult.recordset.map(row => row.TABLE_NAME);
        console.log('📋 Tablas encontradas:', tables);
        
        const requiredTables = ['Orders', 'OrderItems', 'Products', 'Users', 'Addresses', 'Roles', 'Categories'];
        const missingTables = requiredTables.filter(table => !tables.includes(table));
        
        if (missingTables.length > 0) {
            console.warn('⚠️  Faltan tablas:', missingTables);
            console.log('ℹ️  La base de datos puede necesitar inicialización');
        } else {
            console.log('✅ Todas las tablas requeridas están presentes');
        }
        
        // Iniciar el servidor principal
        console.log('🚀 Iniciando servidor de la aplicación...');
        require('./server.js');
        
    } catch (error) {
        console.error('❌ Error iniciando el servidor:', error);
        process.exit(1);
    }
}

// Manejo de señales para cierre graceful
process.on('SIGINT', async () => {
    console.log('\n🛑 Recibida señal SIGINT, cerrando servidor...');
    await database.disconnect();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Recibida señal SIGTERM, cerrando servidor...');
    await database.disconnect();
    process.exit(0);
});

// Iniciar el servidor
startServer();