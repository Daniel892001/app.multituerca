const database = require('../config/database');

class OrderService {
    // Validar datos de entrada del pedido
    validateOrderData(orderData) {
        const errors = [];

        // Validar que existan items
        if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
            errors.push('El pedido debe contener al menos un producto');
        }

        // Validar cada item
        if (orderData.items) {
            orderData.items.forEach((item, index) => {
                if (!item.productId || typeof item.productId !== 'number' || item.productId <= 0) {
                    errors.push(`Item ${index + 1}: ID de producto inválido`);
                }
                if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) {
                    errors.push(`Item ${index + 1}: Cantidad debe ser mayor a 0`);
                }
                if (item.unitPrice === undefined || typeof item.unitPrice !== 'number' || item.unitPrice < 0) {
                    errors.push(`Item ${index + 1}: Precio unitario inválido`);
                }
            });
        }

        // Validar dirección de envío
        if (!orderData.shippingAddressId || typeof orderData.shippingAddressId !== 'number' || orderData.shippingAddressId <= 0) {
            errors.push('ID de dirección de envío inválido');
        }

        // Validar método de pago
        const validPaymentMethods = ['transferencia', 'efectivo'];
        if (!orderData.paymentMethod || !validPaymentMethods.includes(orderData.paymentMethod)) {
            errors.push('Método de pago inválido. Debe ser "transferencia" o "efectivo"');
        }

        // Validar total
        if (orderData.total === undefined || typeof orderData.total !== 'number' || orderData.total <= 0) {
            errors.push('Total del pedido inválido');
        }

        // Validar que el total calculado coincida con el total enviado
        if (orderData.items && orderData.items.length > 0) {
            const calculatedTotal = orderData.items.reduce((sum, item) => {
                return sum + (item.quantity * item.unitPrice);
            }, 0);
            
            // Permitir una pequeña diferencia por redondeo (0.01)
            if (Math.abs(calculatedTotal - orderData.total) > 0.01) {
                errors.push(`Total calculado (${calculatedTotal.toFixed(2)}) no coincide con el total enviado (${orderData.total.toFixed(2)})`);
            }
        }

        return errors;
    }

    // Validar precios de productos contra la base de datos
    async validateProductPrices(orderData, transaction) {
        const errors = [];

        for (const item of orderData.items) {
            const productResult = await transaction.request()
                .input('productId', database.sql.Int, item.productId)
                .query(`
                    SELECT Id, Name, Price, IsActive 
                    FROM Products 
                    WHERE Id = @productId
                `);

            if (productResult.recordset.length === 0) {
                errors.push(`Producto con ID ${item.productId} no encontrado`);
                continue;
            }

            const product = productResult.recordset[0];

            if (!product.IsActive) {
                errors.push(`El producto "${product.Name}" no está disponible`);
                continue;
            }

            // Validar que el precio enviado coincida con el precio actual
            if (Math.abs(product.Price - item.unitPrice) > 0.01) {
                errors.push(`El precio del producto "${product.Name}" ha cambiado. Precio actual: $${product.Price}`);
            }
        }

        return errors;
    }

    // Generar número único de pedido
    generateOrderNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const timestamp = now.getTime().toString().slice(-4);
        
        return `ORD-${year}${month}${day}-${timestamp}`;
    }

    // Crear nuevo pedido con items
    async createOrder(orderData, userId) {
        // Validar datos de entrada
        const validationErrors = this.validateOrderData(orderData);
        if (validationErrors.length > 0) {
            throw new Error(`Datos de pedido inválidos: ${validationErrors.join(', ')}`);
        }

        const transaction = database.transaction();
        
        try {
            await transaction.begin();
            
            // Validar precios de productos contra la base de datos
            const priceErrors = await this.validateProductPrices(orderData, transaction);
            if (priceErrors.length > 0) {
                throw new Error(`Errores de precios: ${priceErrors.join(', ')}`);
            }
            
            // Generar número de pedido único
            const orderNumber = this.generateOrderNumber();
            
            // Validar que la dirección pertenezca al usuario
            const addressCheck = await transaction.request()
                .input('addressId', database.sql.Int, orderData.shippingAddressId)
                .input('userId', database.sql.Int, userId)
                .query(`
                    SELECT Id FROM Addresses 
                    WHERE Id = @addressId AND UserId = @userId
                `);
            
            if (addressCheck.recordset.length === 0) {
                throw new Error('Dirección de envío no válida o no pertenece al usuario');
            }
            
            // Validar stock de productos
            for (const item of orderData.items) {
                const stockCheck = await transaction.request()
                    .input('productId', database.sql.Int, item.productId)
                    .input('quantity', database.sql.Int, item.quantity)
                    .query(`
                        SELECT Id, Name, Stock, Price 
                        FROM Products 
                        WHERE Id = @productId AND Stock >= @quantity AND IsActive = 1
                    `);
                
                if (stockCheck.recordset.length === 0) {
                    const product = await transaction.request()
                        .input('productId', database.sql.Int, item.productId)
                        .query('SELECT Name, Stock FROM Products WHERE Id = @productId');
                    
                    const productName = product.recordset[0]?.Name || 'Producto desconocido';
                    const currentStock = product.recordset[0]?.Stock || 0;
                    
                    throw new Error(`Stock insuficiente para ${productName}. Stock disponible: ${currentStock}`);
                }
            }
            
            // Crear el pedido
            const orderResult = await transaction.request()
                .input('userId', database.sql.Int, userId)
                .input('orderNumber', database.sql.NVarChar(50), orderNumber)
                .input('total', database.sql.Decimal(10, 2), orderData.total)
                .input('status', database.sql.NVarChar(20), 'pending')
                .input('shippingAddressId', database.sql.Int, orderData.shippingAddressId)
                .input('paymentMethod', database.sql.NVarChar(50), orderData.paymentMethod)
                .input('notes', database.sql.NText, orderData.notes || null)
                .query(`
                    INSERT INTO Orders (UserId, OrderNumber, Total, Status, ShippingAddressId, PaymentMethod, Notes)
                    OUTPUT INSERTED.Id, INSERTED.CreatedAt
                    VALUES (@userId, @orderNumber, @total, @status, @shippingAddressId, @paymentMethod, @notes)
                `);
            
            const orderId = orderResult.recordset[0].Id;
            const createdAt = orderResult.recordset[0].CreatedAt;
            
            // Crear los items del pedido y actualizar stock
            for (const item of orderData.items) {
                // Insertar item del pedido
                await transaction.request()
                    .input('orderId', database.sql.Int, orderId)
                    .input('productId', database.sql.Int, item.productId)
                    .input('quantity', database.sql.Int, item.quantity)
                    .input('unitPrice', database.sql.Decimal(10, 2), item.unitPrice)
                    .query(`
                        INSERT INTO OrderItems (OrderId, ProductId, Quantity, UnitPrice)
                        VALUES (@orderId, @productId, @quantity, @unitPrice)
                    `);
                
                // Actualizar stock del producto
                await transaction.request()
                    .input('productId', database.sql.Int, item.productId)
                    .input('quantity', database.sql.Int, item.quantity)
                    .query(`
                        UPDATE Products 
                        SET Stock = Stock - @quantity, UpdatedAt = GETDATE()
                        WHERE Id = @productId
                    `);
            }
            
            await transaction.commit();
            
            // Obtener el pedido completo creado
            const completeOrder = await this.getOrderById(orderId, userId);
            
            return {
                success: true,
                message: 'Pedido creado exitosamente',
                data: { order: completeOrder }
            };
            
        } catch (error) {
            await transaction.rollback();
            console.error('Error creando pedido:', error);
            throw error;
        }
    }

    // Obtener pedidos de un usuario
    async getUserOrders(userId) {
        try {
            const result = await database.query(`
                SELECT 
                    PedidoID as Id,
                    Fecha as CreatedAt,
                    ClienteID as UserId,
                    Total,
                    Estado as Status,
                    ciudadp as City,
                    metodoPago as PaymentMethod,
                    direccionp as Address
                FROM Pedidos 
                WHERE ClienteID = ${userId}
                ORDER BY Fecha DESC
            `);
            
            const orders = [];
            
            for (const orderRow of result.recordset) {
                // Mapear estados de español a inglés
                const statusMapping = {
                    'Pendiente': 'pending',
                    'Pagado': 'confirmed', 
                    'Enviado': 'shipped',
                    'Entregado': 'delivered',
                    'Cancelado': 'cancelled'
                };
                
                // Mapear métodos de pago
                const paymentMapping = {
                    'Tarjeta': 'card',
                    'Efectivo': 'cash',
                    'Transferencia': 'transfer',
                    'Nequi': 'nequi',
                    'Daviplata': 'daviplata'
                };
                
                orders.push({
                    id: orderRow.Id,
                    orderNumber: `ORD-${orderRow.Id}`,
                    total: orderRow.Total || 0,
                    status: statusMapping[orderRow.Status?.trim()] || 'pending',
                    paymentMethod: paymentMapping[orderRow.PaymentMethod?.trim()] || orderRow.PaymentMethod?.trim() || 'No especificado',
                    notes: '',
                    createdAt: orderRow.CreatedAt,
                    updatedAt: orderRow.CreatedAt,
                    shippingAddress: {
                        street: orderRow.Address?.trim() || 'No especificada',
                        city: orderRow.City?.trim() || 'No especificada',
                        state: '',
                        zipCode: '',
                        country: 'Ecuador'
                    },
                    items: [] // Por ahora vacío, se puede implementar después si hay tabla de items
                });
            }
            
            return {
                success: true,
                data: { orders: orders }
            };
            
        } catch (error) {
            console.error('Error obteniendo pedidos del usuario:', error);
            throw error;
        }
    }

    // Obtener todos los pedidos (para administradores)
    async getAllOrders() {
        try {
            const result = await database.query(`
                SELECT 
                    PedidoID as Id,
                    Fecha as CreatedAt,
                    ClienteID as UserId,
                    Total,
                    Estado as Status,
                    ciudadp as City,
                    metodoPago as PaymentMethod,
                    direccionp as Address
                FROM Pedidos
                ORDER BY Fecha DESC
            `);
            
            const orders = [];
            
            for (const orderRow of result.recordset) {
                // Mapear estados de español a inglés
                const statusMapping = {
                    'Pendiente': 'pending',
                    'Pagado': 'confirmed', 
                    'Enviado': 'shipped',
                    'Entregado': 'delivered',
                    'Cancelado': 'cancelled'
                };
                
                // Mapear métodos de pago
                const paymentMapping = {
                    'Tarjeta': 'card',
                    'Efectivo': 'cash',
                    'Transferencia': 'transfer',
                    'Nequi': 'nequi',
                    'Daviplata': 'daviplata'
                };
                
                orders.push({
                    id: orderRow.Id,
                    userId: orderRow.UserId,
                    userName: `Cliente ${orderRow.UserId}`, // Placeholder, se puede mejorar con JOIN a tabla de usuarios
                    userEmail: '', // Placeholder
                    orderNumber: `ORD-${orderRow.Id}`,
                    total: orderRow.Total || 0,
                    status: statusMapping[orderRow.Status?.trim()] || 'pending',
                    paymentMethod: paymentMapping[orderRow.PaymentMethod?.trim()] || orderRow.PaymentMethod?.trim() || 'No especificado',
                    notes: '',
                    createdAt: orderRow.CreatedAt,
                    updatedAt: orderRow.CreatedAt,
                    shippingAddress: {
                        street: orderRow.Address?.trim() || 'No especificada',
                        city: orderRow.City?.trim() || 'No especificada',
                        state: '',
                        zipCode: '',
                        country: 'Ecuador'
                    },
                    items: [] // Por ahora vacío
                });
            }
            
            return {
                success: true,
                data: { orders: orders }
            };
            
        } catch (error) {
            console.error('Error obteniendo todos los pedidos:', error);
            throw error;
        }
    }

    // Obtener pedido específico por ID
    async getOrderById(orderId, userId = null) {
        try {
            let query = `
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
                WHERE PedidoID = @orderId
            `;
            
            const request = database.request().input('orderId', database.sql.Int, orderId);
            
            // Si se proporciona userId, filtrar por usuario (para clientes)
            if (userId !== null) {
                query += ' AND ClienteID = @userId';
                request.input('userId', database.sql.Int, userId);
            }
            
            const result = await request.query(query);
            
            if (result.recordset.length === 0) {
                throw new Error('Pedido no encontrado');
            }
            
            const orderRow = result.recordset[0];
            
            // Mapear estados de español a inglés
            const statusMapping = {
                'Pendiente': 'pending',
                'Pagado': 'confirmed', 
                'Enviado': 'shipped',
                'Entregado': 'delivered',
                'Cancelado': 'cancelled'
            };
            
            // Mapear métodos de pago
            const paymentMapping = {
                'Tarjeta': 'card',
                'Efectivo': 'cash',
                'Transferencia': 'transfer',
                'Nequi': 'nequi',
                'Daviplata': 'daviplata'
            };
            
            const order = {
                id: orderRow.Id,
                userId: orderRow.UserId,
                userName: `Cliente ${orderRow.UserId}`,
                userEmail: '',
                orderNumber: `ORD-${orderRow.Id}`,
                total: orderRow.Total || 0,
                status: statusMapping[orderRow.Status] || 'pending',
                paymentMethod: paymentMapping[orderRow.PaymentMethod] || orderRow.PaymentMethod || 'No especificado',
                notes: '',
                createdAt: orderRow.CreatedAt,
                updatedAt: orderRow.CreatedAt,
                shippingAddress: {
                    street: orderRow.Address || 'No especificada',
                    city: orderRow.City || 'No especificada',
                    state: '',
                    zipCode: '',
                    country: 'Ecuador'
                },
                items: [] // Por ahora vacío, se puede implementar después si hay tabla de items
            };
            
            return order;
            
        } catch (error) {
            console.error('Error obteniendo pedido por ID:', error);
            throw error;
        }
    }

    // Actualizar estado del pedido
    async updateOrderStatus(orderId, status, userId = null) {
        try {
            // Validar que el estado sea válido
            const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
            if (!validStatuses.includes(status)) {
                throw new Error('Estado de pedido no válido');
            }
            
            let query = `
                UPDATE Orders 
                SET Status = @status, UpdatedAt = GETDATE()
                WHERE Id = @orderId
            `;
            
            const request = database.request()
                .input('orderId', database.sql.Int, orderId)
                .input('status', database.sql.NVarChar(20), status);
            
            // Si se proporciona userId, filtrar por usuario (para clientes)
            if (userId !== null) {
                query += ' AND UserId = @userId';
                request.input('userId', database.sql.Int, userId);
            }
            
            const result = await request.query(query);
            
            if (result.rowsAffected[0] === 0) {
                throw new Error('Pedido no encontrado o no autorizado');
            }
            
            // Obtener el pedido actualizado
            const updatedOrder = await this.getOrderById(orderId, userId);
            
            return {
                success: true,
                message: 'Estado del pedido actualizado exitosamente',
                data: { order: updatedOrder }
            };
            
        } catch (error) {
            console.error('Error actualizando estado del pedido:', error);
            throw error;
        }
    }
}

module.exports = new OrderService();