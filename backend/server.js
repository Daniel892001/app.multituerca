const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const database = require('./config/database');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware de seguridad
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https:"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "http://localhost:3002", "http://localhost:8100", "http://localhost:8101"],
            connectSrc: ["'self'", "http://localhost:3002"],
            fontSrc: ["'self'", "https:", "data:"],
        },
    },
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS
app.use(cors({
    origin: [
        'http://localhost:8100',
        'http://localhost:8101',
        'http://127.0.0.1:8100',
        'http://127.0.0.1:8101'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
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

// Servir archivos estáticos (imágenes)
const path = require('path');
app.use('/images', express.static(path.join(__dirname, '../public/img')));

// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'MundiTuerca API funcionando correctamente',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);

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

// Iniciar servidor
const startServer = async () => {
    try {
        // Probar conexión a la base de datos
        await database.connect();
        
        app.listen(PORT, () => {
            console.log(`
🚀 Servidor MundiTuerca API iniciado exitosamente
📍 Puerto: ${PORT}
🌍 Entorno: ${process.env.NODE_ENV}
🗄️  Base de datos: ${process.env.DB_DATABASE}
🔗 Health check: http://localhost:${PORT}/health
🔗 Test DB: http://localhost:${PORT}/api/test-db
            `);
        });
    } catch (error) {
        console.error('❌ Error iniciando servidor:', error);
        process.exit(1);
    }
};

// Manejo de cierre graceful
process.on('SIGINT', async () => {
    console.log('\n🛑 Cerrando servidor...');
    await database.disconnect();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Cerrando servidor...');
    await database.disconnect();
    process.exit(0);
});

startServer();