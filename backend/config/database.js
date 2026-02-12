const sql = require('mssql');
require('dotenv').config({ path: './backend/.env' });

const config = {
    server: process.env.DB_SERVER || 'localhost\\SERVER1',
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE || 'RepuestosApp',
    user: process.env.DB_USER || 'mundituerca_user',
    password: process.env.DB_PASSWORD || 'MundiTuerca2024!',
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false,
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
        enableArithAbort: true,
        connectionTimeout: 60000,
        requestTimeout: 60000
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

class Database {
    constructor() {
        this.pool = null;
    }

    async connect() {
        try {
            if (!this.pool) {
                this.pool = await sql.connect(config);
                console.log('✅ Conectado a SQL Server exitosamente');
            }
            return this.pool;
        } catch (error) {
            console.error('❌ Error conectando a SQL Server:', error);
            throw error;
        }
    }

    async disconnect() {
        try {
            if (this.pool) {
                await this.pool.close();
                this.pool = null;
                console.log('✅ Desconectado de SQL Server');
            }
        } catch (error) {
            console.error('❌ Error desconectando de SQL Server:', error);
        }
    }

    async query(queryString, params = {}) {
        try {
            const pool = await this.connect();
            const request = pool.request();
            
            // Agregar parámetros si existen
            Object.keys(params).forEach(key => {
                request.input(key, params[key]);
            });

            const result = await request.query(queryString);
            return result;
        } catch (error) {
            console.error('❌ Error ejecutando query:', error);
            throw error;
        }
    }

    async execute(procedureName, params = {}) {
        try {
            const pool = await this.connect();
            const request = pool.request();
            
            // Agregar parámetros si existen
            Object.keys(params).forEach(key => {
                request.input(key, params[key]);
            });

            const result = await request.execute(procedureName);
            return result;
        } catch (error) {
            console.error('❌ Error ejecutando procedimiento:', error);
            throw error;
        }
    }
}

// Singleton instance
const database = new Database();

module.exports = database;