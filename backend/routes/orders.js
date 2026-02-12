const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireRole } = require('../middleware/auth');
const orderService = require('../services/orderService');

const router = express.Router();

// Middleware para validar datos de pedido
const validateOrderData = [
    body('items').isArray({ min: 1 }).withMessage('Debe incluir al menos un producto'),
    body('items.*.productId').isInt({ min: 1 }).withMessage('ID de producto inválido'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Cantidad debe ser mayor a 0'),
    body('items.*.unitPrice').isFloat({ min: 0 }).withMessage('Precio unitario inválido'),
    body('shippingAddressId').isInt({ min: 1 }).withMessage('ID de dirección inválido'),
    body('paymentMethod').isIn(['transferencia', 'efectivo']).withMessage('Método de pago inválido'),
    body('total').isFloat({ min: 0 }).withMessage('Total inválido'),
    body('notes').optional().trim()
];

// POST /api/orders - Crear nuevo pedido
router.post('/', authenticateToken, validateOrderData, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos de pedido inválidos',
                errors: errors.array()
            });
        }

        const userId = req.user.userId;
        const orderData = req.body;

        const result = await orderService.createOrder(orderData, userId);
        
        res.status(201).json(result);

    } catch (error) {
        console.error('Error creando pedido:', error);
        
        if (error.message.includes('Stock insuficiente') || 
            error.message.includes('Dirección de envío no válida')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error interno del servidor al crear pedido'
        });
    }
});

// GET /api/orders/user - Obtener pedidos del usuario actual
router.get('/user', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const result = await orderService.getUserOrders(userId);
        
        res.json(result);

    } catch (error) {
        console.error('Error obteniendo pedidos del usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor al obtener pedidos'
        });
    }
});

// GET /api/orders/admin - Obtener todos los pedidos (solo administradores)
router.get('/admin', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const result = await orderService.getAllOrders();
        
        res.json(result);

    } catch (error) {
        console.error('Error obteniendo todos los pedidos:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor al obtener pedidos'
        });
    }
});

// GET /api/orders/:id - Obtener detalles de un pedido específico
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const orderId = parseInt(req.params.id);
        
        if (isNaN(orderId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de pedido inválido'
            });
        }

        // Los clientes solo pueden ver sus propios pedidos
        // Los administradores pueden ver cualquier pedido
        const userId = req.user.role === 'admin' ? null : req.user.userId;
        
        const order = await orderService.getOrderById(orderId, userId);
        
        res.json({
            success: true,
            data: { order: order }
        });

    } catch (error) {
        console.error('Error obteniendo pedido por ID:', error);
        
        if (error.message === 'Pedido no encontrado') {
            return res.status(404).json({
                success: false,
                message: 'Pedido no encontrado'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error interno del servidor al obtener pedido'
        });
    }
});

// PATCH /api/orders/:id/status - Actualizar estado del pedido
router.patch('/:id/status', authenticateToken, [
    body('status').isIn(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])
        .withMessage('Estado de pedido inválido')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Estado inválido',
                errors: errors.array()
            });
        }

        const orderId = parseInt(req.params.id);
        const { status } = req.body;
        
        if (isNaN(orderId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de pedido inválido'
            });
        }

        // Solo los administradores pueden cambiar estados
        // Los clientes pueden cancelar sus propios pedidos pendientes
        let userId = null;
        
        if (req.user.role !== 'admin') {
            if (status !== 'cancelled') {
                return res.status(403).json({
                    success: false,
                    message: 'No autorizado para cambiar este estado'
                });
            }
            userId = req.user.userId;
        }

        const result = await orderService.updateOrderStatus(orderId, status, userId);
        
        res.json(result);

    } catch (error) {
        console.error('Error actualizando estado del pedido:', error);
        
        if (error.message === 'Pedido no encontrado o no autorizado') {
            return res.status(404).json({
                success: false,
                message: 'Pedido no encontrado o no autorizado'
            });
        }

        if (error.message === 'Estado de pedido no válido') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error interno del servidor al actualizar estado'
        });
    }
});

// GET /api/orders - Endpoint para búsqueda y filtrado (administradores)
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const { status, userId, startDate, endDate, page = 1, limit = 20 } = req.query;
        
        // Por ahora retornamos todos los pedidos
        // En el futuro se puede implementar filtrado avanzado
        const result = await orderService.getAllOrders();
        
        res.json(result);

    } catch (error) {
        console.error('Error en búsqueda de pedidos:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor en búsqueda'
        });
    }
});

module.exports = router;