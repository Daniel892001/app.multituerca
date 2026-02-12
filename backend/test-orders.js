const database = require('./config/database');
const orderService = require('./services/orderService');

async function testOrderPersistence() {
    console.log('🧪 Iniciando pruebas de persistencia de pedidos...\n');

    try {
        // Conectar a la base de datos
        await database.connect();
        console.log('✅ Conexión a base de datos establecida');

        // Test 1: Verificar que las tablas existen
        console.log('\n📋 Test 1: Verificando estructura de base de datos...');
        
        const tablesResult = await database.query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE' 
            AND TABLE_NAME IN ('Orders', 'OrderItems', 'Products', 'Users', 'Addresses')
            ORDER BY TABLE_NAME
        `);
        
        const tables = tablesResult.recordset.map(row => row.TABLE_NAME);
        console.log('Tablas encontradas:', tables);
        
        const requiredTables = ['Orders', 'OrderItems', 'Products', 'Users', 'Addresses'];
        const missingTables = requiredTables.filter(table => !tables.includes(table));
        
        if (missingTables.length > 0) {
            console.log('❌ Faltan tablas:', missingTables);
            return;
        }
        console.log('✅ Todas las tablas requeridas existen');

        // Test 2: Verificar que hay datos de prueba
        console.log('\n📋 Test 2: Verificando datos de prueba...');
        
        const usersCount = await database.query('SELECT COUNT(*) as count FROM Users');
        const productsCount = await database.query('SELECT COUNT(*) as count FROM Products');
        const addressesCount = await database.query('SELECT COUNT(*) as count FROM Addresses');
        
        console.log(`Usuarios: ${usersCount.recordset[0].count}`);
        console.log(`Productos: ${productsCount.recordset[0].count}`);
        console.log(`Direcciones: ${addressesCount.recordset[0].count}`);
        
        if (usersCount.recordset[0].count === 0) {
            console.log('❌ No hay usuarios de prueba');
            return;
        }
        
        if (productsCount.recordset[0].count === 0) {
            console.log('❌ No hay productos de prueba');
            return;
        }
        
        console.log('✅ Datos de prueba disponibles');

        // Test 3: Probar generación de número de pedido
        console.log('\n📋 Test 3: Probando generación de número de pedido...');
        
        const orderNumber1 = orderService.generateOrderNumber();
        const orderNumber2 = orderService.generateOrderNumber();
        
        console.log(`Número 1: ${orderNumber1}`);
        console.log(`Número 2: ${orderNumber2}`);
        
        if (orderNumber1 === orderNumber2) {
            console.log('❌ Los números de pedido no son únicos');
        } else {
            console.log('✅ Números de pedido únicos generados correctamente');
        }

        // Test 4: Probar validación de datos
        console.log('\n📋 Test 4: Probando validación de datos...');
        
        const invalidOrderData = {
            items: [],
            shippingAddressId: 'invalid',
            paymentMethod: 'invalid',
            total: -100
        };
        
        const validationErrors = orderService.validateOrderData(invalidOrderData);
        console.log(`Errores de validación encontrados: ${validationErrors.length}`);
        console.log('Errores:', validationErrors);
        
        if (validationErrors.length > 0) {
            console.log('✅ Validación funcionando correctamente');
        } else {
            console.log('❌ La validación no está funcionando');
        }

        // Test 5: Probar consulta de pedidos (sin crear nuevos)
        console.log('\n📋 Test 5: Probando consulta de pedidos existentes...');
        
        try {
            const ordersResult = await database.query(`
                SELECT COUNT(*) as count FROM Orders
            `);
            
            console.log(`Pedidos existentes en la base de datos: ${ordersResult.recordset[0].count}`);
            
            if (ordersResult.recordset[0].count > 0) {
                // Probar obtener pedidos de un usuario
                const firstUserResult = await database.query(`
                    SELECT TOP 1 Id FROM Users ORDER BY Id
                `);
                
                if (firstUserResult.recordset.length > 0) {
                    const userId = firstUserResult.recordset[0].Id;
                    const userOrders = await orderService.getUserOrders(userId);
                    
                    console.log(`Pedidos del usuario ${userId}: ${userOrders.data.orders.length}`);
                    console.log('✅ Consulta de pedidos funcionando');
                } else {
                    console.log('⚠️  No hay usuarios para probar');
                }
            } else {
                console.log('ℹ️  No hay pedidos existentes (esto es normal en una base de datos nueva)');
            }
        } catch (error) {
            console.log('❌ Error en consulta de pedidos:', error.message);
        }

        // Test 6: Verificar estructura de respuesta de la API
        console.log('\n📋 Test 6: Verificando estructura de respuesta...');
        
        try {
            const firstUserResult = await database.query(`
                SELECT TOP 1 Id FROM Users ORDER BY Id
            `);
            
            if (firstUserResult.recordset.length > 0) {
                const userId = firstUserResult.recordset[0].Id;
                const response = await orderService.getUserOrders(userId);
                
                // Verificar estructura de respuesta
                const hasSuccess = response.hasOwnProperty('success');
                const hasData = response.hasOwnProperty('data');
                const hasOrders = response.data && response.data.hasOwnProperty('orders');
                
                console.log(`Tiene 'success': ${hasSuccess}`);
                console.log(`Tiene 'data': ${hasData}`);
                console.log(`Tiene 'orders': ${hasOrders}`);
                
                if (hasSuccess && hasData && hasOrders) {
                    console.log('✅ Estructura de respuesta correcta');
                } else {
                    console.log('❌ Estructura de respuesta incorrecta');
                }
            }
        } catch (error) {
            console.log('❌ Error verificando estructura:', error.message);
        }

        console.log('\n🎉 Pruebas de persistencia completadas');

    } catch (error) {
        console.error('❌ Error en las pruebas:', error);
    } finally {
        await database.disconnect();
        console.log('🔌 Conexión a base de datos cerrada');
    }
}

// Ejecutar las pruebas si el archivo se ejecuta directamente
if (require.main === module) {
    testOrderPersistence();
}

module.exports = { testOrderPersistence };