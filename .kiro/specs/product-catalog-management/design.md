# Design Document - Sistema de Gestión de Catálogo de Productos

## Overview

Este documento describe el diseño técnico para implementar un sistema completo de gestión de catálogo de productos para MundiTuerca, incluyendo estructura de base de datos, APIs, manejo de imágenes y integración con el frontend existente.

## Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (Angular)     │◄──►│   (Node.js)     │◄──►│   (SQL Server)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   File System   │
                       │   (Images)      │
                       └─────────────────┘
```

### Database Schema Design

#### Core Tables

**Categorias** (ya existe, se mejorará)
```sql
CategoriaID (INT, PK, IDENTITY)
Nombre (NVARCHAR(100), NOT NULL)
Descripcion (NVARCHAR(500))
ParentCategoryID (INT, FK to Categorias)
ImagenURL (NVARCHAR(500))
IsActive (BIT, DEFAULT 1)
CreatedAt (DATETIME2, DEFAULT GETDATE())
```

**Marcas** (nueva tabla)
```sql
MarcaID (INT, PK, IDENTITY)
Nombre (NVARCHAR(100), NOT NULL, UNIQUE)
Descripcion (NVARCHAR(500))
LogoURL (NVARCHAR(500))
PaisOrigen (NVARCHAR(100))
IsActive (BIT, DEFAULT 1)
CreatedAt (DATETIME2, DEFAULT GETDATE())
```

**Productos** (se mejorará la existente)
```sql
ProductoID (INT, PK, IDENTITY)
Nombre (NVARCHAR(200), NOT NULL)
Descripcion (NVARCHAR(MAX))
SKU (NVARCHAR(50), UNIQUE, NOT NULL)
CategoriaID (INT, FK to Categorias)
MarcaID (INT, FK to Marcas)
Precio (DECIMAL(10,2), NOT NULL)
PrecioOferta (DECIMAL(10,2))
Stock (INT, DEFAULT 0)
StockMinimo (INT, DEFAULT 5)
Peso (DECIMAL(8,2))
Dimensiones (NVARCHAR(100))
EspecificacionesTecnicas (NVARCHAR(MAX)) -- JSON
ImagenPrincipal (NVARCHAR(500))
IsActive (BIT, DEFAULT 1)
IsFeatured (BIT, DEFAULT 0)
CreatedAt (DATETIME2, DEFAULT GETDATE())
UpdatedAt (DATETIME2, DEFAULT GETDATE())
```

**ProductoImagenes** (nueva tabla)
```sql
ImagenID (INT, PK, IDENTITY)
ProductoID (INT, FK to Productos)
URL (NVARCHAR(500), NOT NULL)
AltText (NVARCHAR(200))
Orden (INT, DEFAULT 0)
IsPrincipal (BIT, DEFAULT 0)
CreatedAt (DATETIME2, DEFAULT GETDATE())
```

**Vehiculos** (nueva tabla)
```sql
VehiculoID (INT, PK, IDENTITY)
Marca (NVARCHAR(50), NOT NULL)
Modelo (NVARCHAR(100), NOT NULL)
AnoInicio (INT, NOT NULL)
AnoFin (INT)
Motor (NVARCHAR(100))
Combustible (NVARCHAR(50))
IsActive (BIT, DEFAULT 1)
```

**ProductoCompatibilidad** (nueva tabla)
```sql
CompatibilidadID (INT, PK, IDENTITY)
ProductoID (INT, FK to Productos)
VehiculoID (INT, FK to Vehiculos)
Notas (NVARCHAR(500))
CreatedAt (DATETIME2, DEFAULT GETDATE())
```

## Components and Interfaces

### Backend Components

#### 1. Product Service (`services/productService.js`)
- **Purpose:** Lógica de negocio para productos
- **Methods:**
  - `getAllProducts(filters, pagination)`
  - `getProductById(id)`
  - `searchProducts(query, filters)`
  - `getProductsByCategory(categoryId)`
  - `getFeaturedProducts()`
  - `getProductCompatibility(productId)`

#### 2. Category Service (`services/categoryService.js`)
- **Purpose:** Gestión de categorías jerárquicas
- **Methods:**
  - `getAllCategories()`
  - `getCategoryTree()`
  - `getCategoryById(id)`
  - `getProductsByCategory(categoryId)`

#### 3. Image Service (`services/imageService.js`)
- **Purpose:** Manejo de imágenes de productos
- **Methods:**
  - `uploadImage(file, productId)`
  - `getProductImages(productId)`
  - `deleteImage(imageId)`
  - `optimizeImage(imagePath)`

#### 4. Vehicle Service (`services/vehicleService.js`)
- **Purpose:** Gestión de compatibilidad de vehículos
- **Methods:**
  - `getAllVehicles()`
  - `getVehiclesByMake(make)`
  - `getCompatibleProducts(vehicleId)`

### API Endpoints

#### Products API (`/api/products`)
```
GET    /api/products              - Lista productos con filtros y paginación
GET    /api/products/:id          - Obtiene producto específico
GET    /api/products/search       - Búsqueda de productos
GET    /api/products/featured     - Productos destacados
GET    /api/products/category/:id - Productos por categoría
POST   /api/products              - Crear producto (admin)
PUT    /api/products/:id          - Actualizar producto (admin)
DELETE /api/products/:id          - Eliminar producto (admin)
```

#### Categories API (`/api/categories`)
```
GET    /api/categories            - Lista todas las categorías
GET    /api/categories/tree       - Árbol de categorías
GET    /api/categories/:id        - Categoría específica
GET    /api/categories/:id/products - Productos de una categoría
```

#### Vehicles API (`/api/vehicles`)
```
GET    /api/vehicles              - Lista todos los vehículos
GET    /api/vehicles/makes        - Lista marcas de vehículos
GET    /api/vehicles/models/:make - Modelos por marca
GET    /api/vehicles/:id/products - Productos compatibles
```

### Frontend Integration

#### Product Service (`src/app/services/product.service.ts`)
```typescript
interface Product {
  id: number;
  name: string;
  description: string;
  sku: string;
  price: number;
  salePrice?: number;
  stock: number;
  category: Category;
  brand: Brand;
  images: ProductImage[];
  specifications: any;
  compatibility: Vehicle[];
  isActive: boolean;
  isFeatured: boolean;
}

interface ProductFilter {
  categoryId?: number;
  brandId?: number;
  minPrice?: number;
  maxPrice?: number;
  vehicleId?: number;
  inStock?: boolean;
  search?: string;
}
```

## Data Models

### Product Data Model
```typescript
export interface Product {
  id: number;
  name: string;
  description: string;
  sku: string;
  categoryId: number;
  category: Category;
  brandId: number;
  brand: Brand;
  price: number;
  salePrice?: number;
  stock: number;
  minStock: number;
  weight?: number;
  dimensions?: string;
  specifications: ProductSpecifications;
  mainImage: string;
  images: ProductImage[];
  isActive: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductSpecifications {
  [key: string]: string | number | boolean;
}

export interface ProductImage {
  id: number;
  url: string;
  altText: string;
  order: number;
  isPrimary: boolean;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  parentId?: number;
  imageUrl?: string;
  isActive: boolean;
}

export interface Brand {
  id: number;
  name: string;
  description?: string;
  logoUrl?: string;
  country?: string;
  isActive: boolean;
}

export interface Vehicle {
  id: number;
  make: string;
  model: string;
  yearStart: number;
  yearEnd?: number;
  engine?: string;
  fuel?: string;
}
```

## Error Handling

### API Error Responses
```typescript
interface ApiError {
  success: false;
  message: string;
  code: string;
  details?: any;
}

// Error Codes
const ERROR_CODES = {
  PRODUCT_NOT_FOUND: 'PRODUCT_NOT_FOUND',
  INVALID_FILTER: 'INVALID_FILTER',
  IMAGE_UPLOAD_FAILED: 'IMAGE_UPLOAD_FAILED',
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK'
};
```

### Frontend Error Handling
- Toast notifications for user-friendly errors
- Loading states during API calls
- Fallback images for missing product images
- Graceful degradation when filters fail

## Testing Strategy

### Backend Testing
1. **Unit Tests:** Services y utilidades
2. **Integration Tests:** API endpoints
3. **Database Tests:** Queries y transacciones
4. **Performance Tests:** Carga de productos y búsquedas

### Frontend Testing
1. **Component Tests:** Catálogo, filtros, producto detalle
2. **Service Tests:** ProductService, CategoryService
3. **E2E Tests:** Flujo completo de navegación del catálogo

### Test Data
- Script de carga con 100+ productos de muestra
- Categorías realistas de repuestos automotrices
- Vehículos populares en Ecuador
- Imágenes placeholder optimizadas

## Performance Considerations

### Database Optimization
- Índices en campos de búsqueda frecuente (SKU, Nombre, CategoriaID)
- Paginación en consultas de productos
- Caché de categorías y marcas
- Optimización de queries de compatibilidad

### Image Optimization
- Compresión automática de imágenes subidas
- Múltiples tamaños (thumbnail, medium, large)
- CDN para servir imágenes estáticas
- Lazy loading en el frontend

### API Performance
- Caché de respuestas frecuentes
- Compresión gzip
- Rate limiting por usuario
- Optimización de queries N+1

## Security Considerations

### Data Protection
- Validación de entrada en todos los endpoints
- Sanitización de datos de productos
- Protección contra SQL injection
- Validación de tipos de archivo para imágenes

### Access Control
- Endpoints de administración protegidos
- Validación de permisos por rol
- Rate limiting en búsquedas
- Logs de acceso a productos

## Deployment Strategy

### Database Migration
1. Crear nuevas tablas sin afectar existentes
2. Migrar datos existentes si los hay
3. Ejecutar script de carga de productos de muestra
4. Verificar integridad de datos

### API Deployment
1. Desplegar nuevos endpoints sin romper existentes
2. Configurar manejo de imágenes
3. Configurar variables de entorno
4. Probar conectividad con frontend

### Frontend Integration
1. Actualizar servicios para usar nuevas APIs
2. Implementar nuevos componentes de catálogo
3. Migrar datos de productos existentes
4. Probar funcionalidad completa