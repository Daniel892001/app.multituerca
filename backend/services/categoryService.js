const database = require('../config/database');

class CategoryService {
    
    /**
     * Obtiene todas las categorías basadas en los datos existentes en Productos
     */
    async getAllCategories() {
        try {
            const query = `
                SELECT DISTINCT 
                    p.CategoriaID as id,
                    CASE 
                        WHEN p.CategoriaID = 1 THEN 'Motor'
                        WHEN p.CategoriaID = 2 THEN 'Frenos'
                        WHEN p.CategoriaID = 3 THEN 'Suspensión'
                        WHEN p.CategoriaID = 4 THEN 'Filtros'
                        WHEN p.CategoriaID = 5 THEN 'Eléctrico'
                        WHEN p.CategoriaID = 6 THEN 'Carrocería'
                        ELSE 'Otros'
                    END as name,
                    CASE 
                        WHEN p.CategoriaID = 1 THEN 'Repuestos para motor'
                        WHEN p.CategoriaID = 2 THEN 'Sistema de frenos'
                        WHEN p.CategoriaID = 3 THEN 'Sistema de suspensión'
                        WHEN p.CategoriaID = 4 THEN 'Filtros de aire, aceite y combustible'
                        WHEN p.CategoriaID = 5 THEN 'Sistema eléctrico'
                        WHEN p.CategoriaID = 6 THEN 'Carrocería y accesorios'
                        ELSE 'Otros repuestos'
                    END as description
                FROM Productos p
                WHERE p.CategoriaID IS NOT NULL
                ORDER BY p.CategoriaID
            `;
            
            const result = await database.query(query);
            return result.recordset;
            
        } catch (error) {
            console.error('Error obteniendo categorías:', error);
            throw new Error('Error al obtener categorías de la base de datos');
        }
    }

    /**
     * Obtiene el árbol de categorías (plano por ahora)
     */
    async getCategoryTree() {
        try {
            const categories = await this.getAllCategories();
            
            // Por ahora devolvemos las categorías como un árbol plano
            return categories.map(cat => ({
                ...cat,
                children: []
            }));
            
        } catch (error) {
            console.error('Error obteniendo árbol de categorías:', error);
            throw new Error('Error al obtener árbol de categorías');
        }
    }

    /**
     * Obtiene una categoría por ID
     */
    async getCategoryById(id) {
        try {
            const query = `
                SELECT DISTINCT 
                    p.CategoriaID as id,
                    CASE 
                        WHEN p.CategoriaID = 1 THEN 'Motor'
                        WHEN p.CategoriaID = 2 THEN 'Frenos'
                        WHEN p.CategoriaID = 3 THEN 'Suspensión'
                        WHEN p.CategoriaID = 4 THEN 'Filtros'
                        WHEN p.CategoriaID = 5 THEN 'Eléctrico'
                        WHEN p.CategoriaID = 6 THEN 'Carrocería'
                        ELSE 'Otros'
                    END as name,
                    CASE 
                        WHEN p.CategoriaID = 1 THEN 'Repuestos para motor'
                        WHEN p.CategoriaID = 2 THEN 'Sistema de frenos'
                        WHEN p.CategoriaID = 3 THEN 'Sistema de suspensión'
                        WHEN p.CategoriaID = 4 THEN 'Filtros de aire, aceite y combustible'
                        WHEN p.CategoriaID = 5 THEN 'Sistema eléctrico'
                        WHEN p.CategoriaID = 6 THEN 'Carrocería y accesorios'
                        ELSE 'Otros repuestos'
                    END as description
                FROM Productos p
                WHERE p.CategoriaID = @id
            `;
            
            const result = await database.query(query, { id });
            
            if (result.recordset.length === 0) {
                return null;
            }
            
            return result.recordset[0];
            
        } catch (error) {
            console.error('Error obteniendo categoría por ID:', error);
            throw new Error('Error al obtener categoría de la base de datos');
        }
    }

    /**
     * Obtiene productos de una categoría específica
     */
    async getProductsByCategory(categoryId, pagination = { page: 1, limit: 20 }) {
        try {
            const { page, limit } = pagination;
            const offset = (page - 1) * limit;
            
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
                    CASE 
                        WHEN p.CategoriaID = 1 THEN 'Motor'
                        WHEN p.CategoriaID = 2 THEN 'Frenos'
                        WHEN p.CategoriaID = 3 THEN 'Suspensión'
                        WHEN p.CategoriaID = 4 THEN 'Filtros'
                        WHEN p.CategoriaID = 5 THEN 'Eléctrico'
                        WHEN p.CategoriaID = 6 THEN 'Carrocería'
                        ELSE 'Otros'
                    END as categoryName
                FROM Productos p
                WHERE p.CategoriaID = @categoryId
                ORDER BY p.Nombre
                OFFSET @offset ROWS
                FETCH NEXT @limit ROWS ONLY
            `;
            
            const result = await database.query(query, { 
                categoryId, 
                offset, 
                limit 
            });
            
            // Obtener el total para paginación
            const countQuery = `
                SELECT COUNT(*) as total
                FROM Productos p
                WHERE p.CategoriaID = @categoryId
            `;
            
            const countResult = await database.query(countQuery, { categoryId });
            const total = countResult.recordset[0].total;
            
            return {
                products: result.recordset,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            };
            
        } catch (error) {
            console.error('Error obteniendo productos por categoría:', error);
            throw new Error('Error al obtener productos por categoría');
        }
    }

    /**
     * Obtiene categorías con iconos para la página principal
     */
    async getCategoriesWithIcons() {
        try {
            const categories = await this.getAllCategories();
            
            // Mapear iconos por ID de categoría
            const iconMap = {
                1: 'car-outline',        // Motor
                2: 'disc-outline',       // Frenos
                3: 'hardware-chip-outline', // Suspensión
                4: 'funnel-outline',     // Filtros
                5: 'flash-outline',      // Eléctrico
                6: 'car-sport-outline'   // Carrocería
            };
            
            return categories.map(category => ({
                ...category,
                icon: iconMap[category.id] || 'cube-outline'
            }));
            
        } catch (error) {
            console.error('Error obteniendo categorías con iconos:', error);
            throw new Error('Error al obtener categorías con iconos');
        }
    }
}

module.exports = new CategoryService();