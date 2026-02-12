const express = require('express');
const orderService = require('./services/orderService');

// Simular el middleware de autenticación
function simulateAuthMiddleware(userId, role = 'customer') {
    return (req, res, next) => {
        req.user = {
            userId: userId,
            role: role
        };
        next();
    };
}

async function testOrdersAPI() {
    try {
        console.log('🔍 Probando API de pedidos...');
        
        // Simular la llamada del controlador
        const mockReq = {
            user: {
                userId: 1,
                role: 'customer'
            }
        };
        
        const mockRes = {
            json: (data) => {
                console.log('✅ Respuesta del API:');
                console.log(JSON.stringify(data, null, 2));
            },
            status: (code) => ({
                json: (data) => {
                    console.log(`❌ Error ${code}:`);
                    console.log(JSON.stringify(data, null, 2));
                }
            })
        };
        
        console.log('📡 Simulando GET /api/orders/user para userId:', mockReq.user.userId);
        
        // Ejecutar la lógica del controlador
        try {
            const result = await orderService.getUserOrders(mockReq.user.userId);
            mockRes.json(result);
        } catch (error) {
            console.error('Error obteniendo pedidos del usuario:', error);
            mockRes.status(500).json({
                success: false,
                message: 'Error interno del servidor al obtener pedidos'
            });
        }
        
        // Probar con userId = 2
        console.log('\n📡 Simulando GET /api/orders/user para userId: 2');
        try {
            const result2 = await orderService.getUserOrders(2);
            console.log('✅ Respuesta para userId=2:');
            console.log(`Pedidos encontrados: ${result2.data.orders.length}`);
        } catch (error) {
            console.error('Error obteniendo pedidos para userId=2:', error);
        }
        
        // Probar con userId = 3
        console.log('\n📡 Simulando GET /api/orders/user para userId: 3');
        try {
            const result3 = await orderService.getUserOrders(3);
            console.log('✅ Respuesta para userId=3:');
            console.log(`Pedidos encontrados: ${result3.data.orders.length}`);
        } catch (error) {
            console.error('Error obteniendo pedidos para userId=3:', error);
        }
        
    } catch (error) {
        console.error('❌ Error en la prueba del API:', error);
    }
}

// Ejecutar la prueba
testOrdersAPI().then(() => {
    console.log('\n🏁 Prueba del API completada');
    process.exit(0);
}).catch(error => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
});