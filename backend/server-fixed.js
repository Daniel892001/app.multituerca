const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: './backend/.env' });

const database = require('./config/database');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3002; // Cambiado a 3002 para evitar conflictos

// Middleware de seguridad
app.use(helmet());

// CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:8100',
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: {
        success: false,
        message: 'Demasiadas solicitudes, intenta nuevamente más tarde'
    }
});
app.use('/api/', limiter);

// Logging
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'MundiTuerca API funcionando correctamente',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
});

// Ruta para probar conexión a la base de datos
app.get('/api/test-db', async (req, res) => {
    try {
        const result = await database.query('SELECT @@VERSION as version, DB_NAME() as database_name');
        res.json({
            success: true,
            message: 'Conexión a base de datos exitosa',
            data: result.recordset[0]
        });
    } catch (error) {
        console.error('Error probando conexión:', error);
        res.status(500).json({
            success: false,
            message: 'Error conectando a la base de datos',
            error: error.message
        });
    }
});

// Rutas de la API
app.use('/api/auth', authRoutes);

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// Manejo global de errores
app.use((error, req, res, next) => {
    console.error('Error no manejado:', error);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
});

// Iniciar servidor sin requerir conexión a DB
const startServer = async () => {
    try {
        app.listen(PORT, () => {
            console.log(`
🚀 Servidor MundiTuerca API iniciado exitosamente
📍 Puerto: ${PORT}
🌍 Entorno: ${process.env.NODE_ENV}
🗄️  Base de datos: ${process.env.DB_DATABASE}
🔗 Health check: http://localhost:${PORT}/health
🔗 Test DB: http://localhost:${PORT}/api/test-db
            `);
            
            // Probar conexión a la base de datos de forma asíncrona
            testDatabaseConnection();
        });
    } catch (error) {
        console.error('❌ Error iniciando servidor:', error);
        process.exit(1);
    }
};

// Función para probar la conexión a la base de datos
async function testDatabaseConnection() {
    try {
        console.log('🔍 Probando conexión a la base de datos...');
        await database.connect();
        console.log('✅ Conexión a base de datos exitosa');
    } catch (error) {
        console.warn('⚠️  Advertencia: No se pudo conectar a la base de datos al inicio');
        console.warn('   El servidor seguirá funcionando, pero las operaciones de DB fallarán');
        console.warn('   Error:', error.message);
    }
}

// Manejo de cierre graceful
process.on('SIGINT', async () => {
    console.log('\n🛑 Cerrando servidor...');
    try {
        await database.disconnect();
    } catch (error) {
        console.warn('Advertencia al cerrar DB:', error.message);
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Cerrando servidor...');
    try {
        await database.disconnect();
    } catch (error) {
        console.warn('Advertencia al cerrar DB:', error.message);
    }
    process.exit(0);
});

startServer();