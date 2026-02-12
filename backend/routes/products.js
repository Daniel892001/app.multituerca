const express = require('express');
const router = express.Router();
const productService = require('../services/productService');
const categoryService = require('../services/categoryService');

/**
 * GET /api/products
 * Obtiene lista de productos con filtros y paginación
 */
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            categoryId,
            search,
            minPrice,
            maxPrice,
            inStock
        } = req.query;

        const filters = {};
        if (categoryId) filters.categoryId = parseInt(categoryId);
        if (search) filters.search = search;
        if (minPrice) filters.minPrice = parseFloat(minPrice);
        if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
        if (inStock === 'true') filters.inStock = true;

        const pagination = {
            page: parseInt(page),
            limit: parseInt(limit)
        };

        const result = await productService.getAllProducts(filters, pagination);

        res.json({
            success: true,
            message: 'Productos obtenidos exitosamente',
            data: result.products,
            pagination: result.pagination
        });

    } catch (error) {
        console.error('Error en GET /api/products:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener productos',
            error: error.message
        });
    }
});

/**
 * GET /api/products/featured
 * Obtiene productos destacados
 */
router.get('/featured', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        
        const products = await productService.getFeaturedProducts(parseInt(limit));

        res.json({
            success: true,
            message: 'Productos destacados obtenidos exitosamente',
            data: products
        });

    } catch (error) {
        console.error('Error en GET /api/products/featured:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener productos destacados',
            error: error.message
        });
    }
});

/**
 * GET /api/products/search
 * Busca productos por texto
 */
router.get('/search', async (req, res) => {
    try {
        const {
            q: searchTerm,
            page = 1,
            limit = 20,
            categoryId,
            minPrice,
            maxPrice,
            inStock
        } = req.query;

        if (!searchTerm || searchTerm.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Término de búsqueda requerido'
            });
        }

        const filters = {};
        if (categoryId) filters.categoryId = parseInt(categoryId);
        if (minPrice) filters.minPrice = parseFloat(minPrice);
        if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
        if (inStock === 'true') filters.inStock = true;

        const pagination = {
            page: parseInt(page),
            limit: parseInt(limit)
        };

        const result = await productService.searchProducts(searchTerm, filters, pagination);

        res.json({
            success: true,
            message: 'Búsqueda completada exitosamente',
            data: result.products,
            pagination: result.pagination,
            searchTerm
        });

    } catch (error) {
        console.error('Error en GET /api/products/search:', error);
        res.status(500).json({
            success: false,
            message: 'Error al buscar productos',
            error: error.message
        });
    }
});

/**
 * GET /api/products/category/:id
 * Obtiene productos de una categoría específica
 */
router.get('/category/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 20 } = req.query;

        const categoryId = parseInt(id);
        if (isNaN(categoryId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de categoría inválido'
            });
        }

        const pagination = {
            page: parseInt(page),
            limit: parseInt(limit)
        };

        const result = await productService.getProductsByCategory(categoryId, pagination);

        res.json({
            success: true,
            message: 'Productos de categoría obtenidos exitosamente',
            data: result.products,
            pagination: result.pagination
        });

    } catch (error) {
        console.error('Error en GET /api/products/category/:id:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener productos por categoría',
            error: error.message
        });
    }
});

/**
 * GET /api/products/:id
 * Obtiene un producto específico por ID
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const productId = parseInt(id);
        if (isNaN(productId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de producto inválido'
            });
        }

        const product = await productService.getProductById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Producto obtenido exitosamente',
            data: product
        });

    } catch (error) {
        console.error('Error en GET /api/products/:id:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener producto',
            error: error.message
        });
    }
});

/**
 * PUT /api/products/:id
 * Actualiza un producto completo (admin)
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const productData = req.body;

        const productId = parseInt(id);
        if (isNaN(productId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de producto inválido'
            });
        }

        // Validar datos del producto
        const validationErrors = productService.validateProductData(productData);
        if (validationErrors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Datos de producto inválidos',
                errors: validationErrors
            });
        }

        const updatedProduct = await productService.updateProduct(productId, productData);

        if (!updatedProduct) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Producto actualizado exitosamente',
            data: updatedProduct
        });

    } catch (error) {
        console.error('Error en PUT /api/products/:id:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar producto',
            error: error.message
        });
    }
});

/**
 * PATCH /api/products/:id/stock
 * Actualiza el stock de un producto
 */
router.patch('/:id/stock', async (req, res) => {
    try {
        const { id } = req.params;
        const { stock } = req.body;

        const productId = parseInt(id);
        if (isNaN(productId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de producto inválido'
            });
        }

        if (typeof stock !== 'number' || stock < 0) {
            return res.status(400).json({
                success: false,
                message: 'Stock debe ser un número mayor o igual a 0'
            });
        }

        const updated = await productService.updateStock(productId, stock);

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Stock actualizado exitosamente'
        });

    } catch (error) {
        console.error('Error en PATCH /api/products/:id/stock:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar stock',
            error: error.message
        });
    }
});

module.exports = router;