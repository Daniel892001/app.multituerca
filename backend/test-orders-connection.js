const database = require('./config/database');

async function testOrdersConnection() {
    try {
        console.log('🔍 Probando conexión a la base de datos...');
        
        // Probar conexión básica
        const testConnection = await database.query('SELECT 1 as test');
        console.log('✅ Conexión a la base de datos exitosa');
        
        // Verificar si existe la tabla Pedidos
        const tableCheck = await database.query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_NAME = 'Pedidos'
        `);
        
        if (tableCheck.recordset.length === 0) {
            console.log('❌ La tabla "Pedidos" no existe');
            
            // Verificar si existe la tabla Orders
            const ordersCheck = await database.query(`
                SELECT TABLE_NAME 
                FROM INFORMATION_SCHEMA.TABLES 
                WHERE TABLE_NAME = 'Orders'
            `);
            
            if (ordersCheck.recordset.length > 0) {
                console.log('✅ La tabla "Orders" existe');
            } else {
                console.log('❌ Ni "Pedidos" ni "Orders" existen');
            }
            return;
        }
        
        console.log('✅ La tabla "Pedidos" existe');
        
        // Verificar estructura de la tabla
        const columnsCheck = await database.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'Pedidos'
            ORDER BY ORDINAL_POSITION
        `);
        
        console.log('📋 Columnas en la tabla Pedidos:');
        columnsCheck.recordset.forEach(col => {
            console.log(`   - ${col.COLUMN_NAME}`);
        });
        
        // Contar total de pedidos
        const countResult = await database.query('SELECT COUNT(*) as total FROM Pedidos');
        console.log(`📊 Total de pedidos en la tabla: ${countResult.recordset[0].total}`);
        
        // Mostrar algunos pedidos de ejemplo
        const sampleOrders = await database.query(`
            SELECT TOP 5 PedidoID, fecha, ClienteID, Total, Estado 
            FROM Pedidos 
            ORDER BY fecha DESC
        `);
        
        console.log('📝 Pedidos de ejemplo:');
        sampleOrders.recordset.forEach(order => {
            console.log(`   - ID: ${order.PedidoID}, Cliente: ${order.ClienteID}, Total: ${order.Total}, Estado: ${order.Estado}`);
        });
        
        // Probar la consulta específica que usa el servicio
        console.log('\n🔍 Probando consulta del servicio para ClienteID = 1...');
        const serviceQuery = await database.query(`
            SELECT 
                PedidoID as Id,
                fecha as CreatedAt,
                ClienteID as UserId,
                Total,
                Estado as Status,
                ciudadp as City,
                metodoPago as PaymentMethod,
                direccionp as Address
            FROM Pedidos 
            WHERE ClienteID = 1
            ORDER BY fecha DESC
        `);
        
        console.log(`✅ Consulta exitosa. Pedidos encontrados para ClienteID=1: ${serviceQuery.recordset.length}`);
        
        if (serviceQuery.recordset.length > 0) {
            console.log('📝 Primer pedido encontrado:');
            console.log(JSON.stringify(serviceQuery.recordset[0], null, 2));
        }
        
        // Probar con ClienteID = 2
        console.log('\n🔍 Probando consulta del servicio para ClienteID = 2...');
        const serviceQuery2 = await database.query(`
            SELECT 
                PedidoID as Id,
                fecha as CreatedAt,
                ClienteID as UserId,
                Total,
                Estado as Status,
                ciudadp as City,
                metodoPago as PaymentMethod,
                direccionp as Address
            FROM Pedidos 
            WHERE ClienteID = 2
            ORDER BY fecha DESC
        `);
        
        console.log(`✅ Consulta exitosa. Pedidos encontrados para ClienteID=2: ${serviceQuery2.recordset.length}`);
        
        // Mostrar todos los ClienteID únicos
        const clientsResult = await database.query('SELECT DISTINCT ClienteID FROM Pedidos ORDER BY ClienteID');
        console.log('\n👥 ClienteIDs únicos en la tabla:');
        clientsResult.recordset.forEach(client => {
            console.log(`   - ClienteID: ${client.ClienteID}`);
        });
        
    } catch (error) {
        console.error('❌ Error en la prueba:', error);
        console.error('Detalles del error:', error.message);
    }
}

// Ejecutar la prueba
testOrdersConnection().then(() => {
    console.log('\n🏁 Prueba completada');
    process.exit(0);
}).catch(error => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
});