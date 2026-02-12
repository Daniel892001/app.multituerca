const database = require('./config/database');
require('dotenv').config();

async function checkClientesTable() {
    console.log('🔍 Verificando estructura de la tabla Clientes...\n');
    
    try {
        // Obtener estructura de la tabla Clientes
        const columnsResult = await database.query(`
            SELECT 
                COLUMN_NAME,
                DATA_TYPE,
                IS_NULLABLE,
                CHARACTER_MAXIMUM_LENGTH,
                COLUMN_DEFAULT
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'Clientes'
            ORDER BY ORDINAL_POSITION
        `);
        
        console.log('📋 Estructura de la tabla Clientes:');
        console.log('='.repeat(80));
        columnsResult.recordset.forEach(col => {
            const length = col.CHARACTER_MAXIMUM_LENGTH ? `(${col.CHARACTER_MAXIMUM_LENGTH})` : '';
            const nullable = col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL';
            const defaultVal = col.COLUMN_DEFAULT ? ` DEFAULT ${col.COLUMN_DEFAULT}` : '';
            console.log(`${col.COLUMN_NAME.padEnd(20)} ${col.DATA_TYPE}${length.padEnd(10)} ${nullable}${defaultVal}`);
        });
        
        // Verificar algunos registros de ejemplo
        console.log('\n📊 Datos de ejemplo en la tabla Clientes:');
        console.log('='.repeat(80));
        const dataResult = await database.query('SELECT TOP 5 * FROM Clientes');
        
        if (dataResult.recordset.length > 0) {
            console.log(`Total de clientes: ${dataResult.recordset.length} (mostrando primeros 5)`);
            dataResult.recordset.forEach((cliente, index) => {
                console.log(`\n${index + 1}. Cliente:`);
                Object.keys(cliente).forEach(key => {
                    console.log(`   ${key}: ${cliente[key]}`);
                });
            });
        } else {
            console.log('⚠️  No hay datos en la tabla Clientes');
        }
        
        // Verificar si necesitamos agregar campos para autenticación
        const hasPassword = columnsResult.recordset.some(col => 
            col.COLUMN_NAME.toLowerCase().includes('password') || 
            col.COLUMN_NAME.toLowerCase().includes('contraseña')
        );
        
        const hasEmail = columnsResult.recordset.some(col => 
            col.COLUMN_NAME.toLowerCase().includes('email') || 
            col.COLUMN_NAME.toLowerCase().includes('correo')
        );
        
        console.log('\n🔐 Verificación de campos de autenticación:');
        console.log(`   - Campo de contraseña: ${hasPassword ? '✅ Encontrado' : '❌ Faltante'}`);
        console.log(`   - Campo de email: ${hasEmail ? '✅ Encontrado' : '❌ Faltante'}`);
        
        if (!hasPassword || !hasEmail) {
            console.log('\n💡 Necesitas agregar campos para autenticación:');
            if (!hasEmail) console.log('   - Campo email (VARCHAR(255))');
            if (!hasPassword) console.log('   - Campo password_hash (VARCHAR(255))');
        }
        
    } catch (error) {
        console.error('❌ Error verificando tabla Clientes:', error.message);
    } finally {
        await database.disconnect();
        process.exit(0);
    }
}

checkClientesTable();