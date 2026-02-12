const orderService = require('./services/orderService');

async function testUserOrders() {
    try {
        console.log('🔍 Probando getUserOrders para ClienteID = 1...');
        
        const result = await orderService.getUserOrders(1);
        
        console.log('✅ Resultado exitoso:');
        console.log('Success:', result.success);
        console.log('Número de pedidos:', result.data.orders.length);
        
        if (result.data.orders.length > 0) {
            console.log('\n📝 Primer pedido:');
            console.log(JSON.stringify(result.data.orders[0], null, 2));
            
            console.log('\n📝 Todos los pedidos:');
            result.data.orders.forEach((order, index) => {
                console.log(`${index + 1}. ID: ${order.id}, Total: ${order.total}, Estado: ${order.status}, Fecha: ${order.createdAt}`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error en getUserOrders:', error);
        console.error('Mensaje:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Ejecutar la prueba
testUserOrders().then(() => {
    console.log('\n🏁 Prueba completada');
    process.exit(0);
}).catch(error => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
});