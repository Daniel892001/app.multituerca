const express = require('express');
const router = express.Router();
const categoryService = require('../services/categoryService');

/**
 * GET /api/categories
 * Obtiene todas las categorías
 */
router.get('/', async (req, res) => {
    try {
        const categories = await categoryService.getAllCategories();

        res.json({
            success: true,
            message: 'Categorías obtenidas exitosamente',
            data: categories
        });

    } catch (error) {
        console.error('Error en GET /api/categories:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener categorías',
            error: error.message
        });
    }
});

/**
 * GET /api/categories/with-icons
 * Obtiene categorías con iconos para la página principal
 */
router.get('/with-icons', async (req, res) => {
    try {
        const categories = await categoryService.getCategoriesWithIcons();

        res.json({
            success: true,
            message: 'Categorías con iconos obtenidas exitosamente',
            data: categories
        });

    } catch (error) {
        console.error('Error en GET /api/categories/with-icons:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener categorías con iconos',
            error: error.message
        });
    }
});

/**
 * GET /api/categories/tree
 * Obtiene el árbol jerárquico de categorías
 */
router.get('/tree', async (req, res) => {
    try {
        const categoryTree = await categoryService.getCategoryTree();

        res.json({
            success: true,
            message: 'Árbol de categorías obtenido exitosamente',
            data: categoryTree
        });

    } catch (error) {
        console.error('Error en GET /api/categories/tree:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener árbol de categorías',
            error: error.message
        });
    }
});

/**
 * GET /api/categories/:id
 * Obtiene una categoría específica por ID
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const categoryId = parseInt(id);
        if (isNaN(categoryId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de categoría inválido'
            });
        }

        const category = await categoryService.getCategoryById(categoryId);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Categoría obtenida exitosamente',
            data: category
        });

    } catch (error) {
        console.error('Error en GET /api/categories/:id:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener categoría',
            error: error.message
        });
    }
});

/**
 * GET /api/categories/:id/products
 * Obtiene productos de una categoría específica
 */
router.get('/:id/products', async (req, res) => {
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

        const result = await categoryService.getProductsByCategory(categoryId, pagination);

        res.json({
            success: true,
            message: 'Productos de categoría obtenidos exitosamente',
            data: result.products,
            pagination: result.pagination
        });

    } catch (error) {
        console.error('Error en GET /api/categories/:id/products:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener productos por categoría',
            error: error.message
        });
    }
});

module.exports = router;