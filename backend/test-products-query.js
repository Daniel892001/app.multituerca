const database = require('./config/database');

async function testProductsQuery() {
    try {
        console.log('🔍 Probando consulta de productos...');
        
        // Primero, verificar la estructura de la tabla
        const structureQuery = `
            SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'Productos'
            ORDER BY ORDINAL_POSITION
        `;
        
        console.log('📋 Estructura de la tabla Productos:');
        const structure = await database.query(structureQuery);
        console.table(structure.recordset);
        
        // Verificar si hay datos en la tabla
        const countQuery = 'SELECT COUNT(*) as total FROM Productos';
        const countResult = await database.query(countQuery);
        console.log(`📊 Total de productos en la tabla: ${countResult.recordset[0].total}`);
        
        // Obtener algunos productos de muestra
        const sampleQuery = 'SELECT TOP 5 * FROM Productos';
        const sampleResult = await database.query(sampleQuery);
        console.log('📦 Productos de muestra:');
        console.table(sampleResult.recordset);
        
        // Verificar tabla de categorías
        const categoriesQuery = `
            SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'Categorias'
            ORDER BY ORDINAL_POSITION
        `;
        
        console.log('📋 Estructura de la tabla Categorias:');
        const categoriesStructure = await database.query(categoriesQuery);
        console.table(categoriesStructure.recordset);
        
        // Verificar datos de categorías
        const categoriesCountQuery = 'SELECT COUNT(*) as total FROM Categorias';
        const categoriesCountResult = await database.query(categoriesCountQuery);
        console.log(`📊 Total de categorías: ${categoriesCountResult.recordset[0].total}`);
        
        const categoriesSampleQuery = 'SELECT TOP 5 * FROM Categorias';
        const categoriesSampleResult = await database.query(categoriesSampleQuery);
        console.log('📂 Categorías de muestra:');
        console.table(categoriesSampleResult.recordset);
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await database.disconnect();
    }
}

testProductsQuery();