const database = require('../config/database');
const sql = require('mssql');
require('dotenv').config();

class ProductService {
    
    /**
     * Transforma las rutas de imágenes de Windows a rutas web
     */
    transformImageUrl(windowsPath) {
        if (!windowsPath) return null;
        
        // Extraer solo el nombre del archivo de la ruta completa
        const fileName = windowsPath.split('\\').pop().split('/').pop();
        
        // Usar el puerto correcto del servidor actual
        const port = process.env.PORT || 3001;
        
        // Retornar la URL web accesible - forzar puerto 3001 temporalmente
        return `http://localhost:3001/images/${fileName}`;
    }

    /**
     * Obtiene todos los productos con filtros y paginación
     */
    async getAllProducts(filters = {}, pagination = { page: 1, limit: 20 }) {
        try {
            const { page, limit } = pagination;
            const offset = (page - 1) * limit;
            
            let whereClause = 'WHERE 1=1';
            const params = {};
            
            // Aplicar filtros
            if (filters.categoryId) {
                whereClause += ' AND p.CategoriaID = @categoryId';
                params.categoryId = filters.categoryId;
            }
            
            if (filters.search) {
                whereClause += ' AND (p.Nombre LIKE @search OR p.Descripcion LIKE @search OR p.CodigoParte LIKE @search)';
                params.search = `%${filters.search}%`;
            }
            
            if (filters.minPrice) {
                whereClause += ' AND p.Precio >= @minPrice';
                params.minPrice = filters.minPrice;
            }
            
            if (filters.maxPrice) {
                whereClause += ' AND p.Precio <= @maxPrice';
                params.maxPrice = filters.maxPrice;
            }
            
            if (filters.inStock) {
                whereClause += ' AND p.Stock > 0';
            }

            const query = `
                SELECT 
                    p.ProductoID as id,
                    p.Nombre as name,
                    p.Descripcion as description,
                    p.CodigoParte as sku,
                    p.Precio as price,
                    p.Stock as stock,
                    p.ImagenURL as imageUrl,
                    p.CategoriaID as categoryId,
                    p.CategoriaID as categoryName
                FROM Productos p
                ${whereClause}
                ORDER BY p.ProductoID DESC
                OFFSET @offset ROWS
                FETCH NEXT @limit ROWS ONLY
            `;
            
            params.offset = offset;
            params.limit = limit;
            
            const result = await database.query(query, params);
            
            // Transformar las URLs de imágenes
            const products = result.recordset.map(product => ({
                ...product,
                imageUrl: this.transformImageUrl(product.imageUrl)
            }));
            
            // Obtener el total de productos para paginación
            const countQuery = `
                SELECT COUNT(*) as total
                FROM Productos p
                ${whereClause}
            `;
            
            const countResult = await database.query(countQuery, params);
            const total = countResult.recordset[0].total;
            
            return {
                products: products,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            };
            
        } catch (error) {
            console.error('Error obteniendo productos:', error);
            throw new Error('Error al obtener productos de la base de datos');
        }
    }

    /**
     * Obtiene un producto por ID
     */
    async getProductById(id) {
        try {
            const query = `
                SELECT 
                    p.ProductoID as id,
                    p.Nombre as name,
                    p.Descripcion as description,
                    p.CodigoParte as sku,
                    p.Precio as price,
                    p.Stock as stock,
                    p.ImagenURL as imageUrl,
                    p.CategoriaID as categoryId,
                    p.CategoriaID as categoryName
                FROM Productos p
                WHERE p.ProductoID = @id
            `;
            
            const result = await database.query(query, { id });
            
            if (result.recordset.length === 0) {
                return null;
            }
            
            const product = result.recordset[0];
            
            // Transformar la URL de imagen
            return {
                ...product,
                imageUrl: this.transformImageUrl(product.imageUrl)
            };
            
        } catch (error) {
            console.error('Error obteniendo producto por ID:', error);
            throw new Error('Error al obtener producto de la base de datos');
        }
    }

    /**
     * Busca productos por texto
     */
    async searchProducts(searchTerm, filters = {}) {
        try {
            const searchFilters = {
                ...filters,
                search: searchTerm
            };
            
            return await this.getAllProducts(searchFilters);
            
        } catch (error) {
            console.error('Error buscando productos:', error);
            throw new Error('Error al buscar productos');
        }
    }

    /**
     * Obtiene productos por categoría
     */
    async getProductsByCategory(categoryId, pagination = { page: 1, limit: 20 }) {
        try {
            const filters = { categoryId };
            return await this.getAllProducts(filters, pagination);
            
        } catch (error) {
            console.error('Error obteniendo productos por categoría:', error);
            throw new Error('Error al obtener productos por categoría');
        }
    }

    /**
     * Obtiene productos destacados
     */
    async getFeaturedProducts(limit = 10) {
        try {
            const query = `
                SELECT TOP (@limit)
                    p.ProductoID as id,
                    p.Nombre as name,
                    p.Descripcion as description,
                    p.CodigoParte as sku,
                    p.Precio as price,
                    p.Stock as stock,
                    p.ImagenURL as imageUrl,
                    p.CategoriaID as categoryId,
                    p.CategoriaID as categoryName
                FROM Productos p
                WHERE p.Stock > 0
                ORDER BY p.ProductoID DESC
            `;
            
            const result = await database.query(query, { limit });
            
            // Transformar las URLs de imágenes
            const products = result.recordset.map(product => ({
                ...product,
                imageUrl: this.transformImageUrl(product.imageUrl)
            }));
            
            return products;
            
        } catch (error) {
            console.error('Error obteniendo productos destacados:', error);
            throw new Error('Error al obtener productos destacados');
        }
    }

    /**
     * Actualiza un producto completo
     */
    async updateProduct(productId, productData) {
        try {
            const query = `
                UPDATE Productos 
                SET 
                    Nombre = @name,
                    Descripcion = @description,
                    Precio = @price,
                    Stock = @stock,
                    CodigoParte = @sku,
                    CategoriaID = @categoryId
                WHERE ProductoID = @productId
            `;
            
            const params = {
                productId,
                name: productData.name,
                description: productData.description,
                price: productData.price,
                stock: productData.stock || 0,
                sku: productData.sku,
                categoryId: productData.categoryId
            };
            
            const result = await database.query(query, params);
            
            if (result.rowsAffected[0] > 0) {
                // Retornar el producto actualizado
                return await this.getProductById(productId);
            }
            
            return null;
            
        } catch (error) {
            console.error('Error actualizando producto:', error);
            throw new Error('Error al actualizar producto en la base de datos');
        }
    }

    /**
     * Actualiza el stock de un producto
     */
    async updateStock(productId, newStock) {
        try {
            const query = `
                UPDATE Productos 
                SET Stock = @newStock
                WHERE ProductoID = @productId
            `;
            
            const result = await database.query(query, { 
                productId, 
                newStock 
            });
            
            return result.rowsAffected[0] > 0;
            
        } catch (error) {
            console.error('Error actualizando stock:', error);
            throw new Error('Error al actualizar stock del producto');
        }
    }

    /**
     * Valida los datos de un producto
     */
    validateProductData(productData) {
        const errors = [];
        
        if (!productData.name || productData.name.trim().length === 0) {
            errors.push('El nombre del producto es requerido');
        }
        
        if (!productData.sku || productData.sku.trim().length === 0) {
            errors.push('El código del producto es requerido');
        }
        
        if (!productData.price || productData.price <= 0) {
            errors.push('El precio debe ser mayor a 0');
        }
        
        if (!productData.categoryId) {
            errors.push('La categoría es requerida');
        }
        
        if (productData.stock < 0) {
            errors.push('El stock no puede ser negativo');
        }
        
        return errors;
    }
}

module.exports = new ProductService();