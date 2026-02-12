# Design Document

## Overview

El sistema actual presenta una desconexión crítica entre el frontend y backend en el manejo de pedidos. El frontend tiene un servicio de pedidos (`OrderService`) que intenta comunicarse con endpoints de API que no existen en el backend, y la página de pedidos (`OrdersPage`) está configurada para mostrar datos mock en lugar de datos reales de la base de datos.

La base de datos ya tiene las tablas necesarias (`Orders`, `OrderItems`, `Addresses`) pero falta la implementación completa del backend para manejar las operaciones CRUD de pedidos.

## Architecture

### Current State
- **Frontend**: `OrderService` configurado para hacer llamadas HTTP a `/api/orders/*`
- **Backend**: No existe el archivo `routes/orders.js` ni el servicio correspondiente
- **Database**: Tablas `Orders`, `OrderItems`, `Addresses` ya definidas en el esquema
- **UI**: `OrdersPage` usando datos mock (`mockOrders`) en lugar de datos reales

### Target State
- **Backend**: Implementar rutas completas para pedidos (`/api/orders`)
- **Backend**: Crear servicio de pedidos (`orderService.js`) para operaciones de base de datos
- **Frontend**: Conectar `OrdersPage` al `OrderService` real
- **Frontend**: Eliminar datos mock y usar datos de la API

## Components and Interfaces

### Backend Components

#### 1. Order Routes (`backend/routes/orders.js`)
Endpoints a implementar:
- `POST /api/orders` - Crear nuevo pedido
- `GET /api/orders/user` - Obtener pedidos del usuario actual
- `GET /api/orders/admin` - Obtener todos los pedidos (admin)
- `GET /api/orders/:id` - Obtener detalles de un pedido específico
- `PATCH /api/orders/:id/status` - Actualizar estado del pedido

#### 2. Order Service (`backend/services/orderService.js`)
Funciones a implementar:
- `createOrder(orderData, userId)` - Crear pedido con items
- `getUserOrders(userId)` - Obtener pedidos de un usuario
- `getAllOrders()` - Obtener todos los pedidos
- `getOrderById(orderId, userId)` - Obtener pedido específico
- `updateOrderStatus(orderId, status)` - Actualizar estado
- `generateOrderNumber()` - Generar número único de pedido

### Frontend Components

#### 1. OrdersPage Modifications
- Eliminar `mockOrders` y usar `OrderService.getUserOrders()`
- Actualizar filtros de estado para vista de cliente: "TODOS", "PENDIENTES", "ENVIADOS", "ENTREGADOS"
- Implementar manejo de errores y estados de carga
- Conectar acciones de botones a funciones reales del servicio

#### 2. OrderService Enhancements
- Validar que los endpoints coincidan con el backend
- Mejorar manejo de errores
- Agregar logging para debugging

## Data Models

### Database Schema (Already Exists)
```sql
Orders (
  Id, UserId, OrderNumber, Total, Status, 
  ShippingAddressId, PaymentMethod, Notes, 
  CreatedAt, UpdatedAt
)

OrderItems (
  Id, OrderId, ProductId, Quantity, 
  UnitPrice, TotalPrice
)

Addresses (
  Id, UserId, Street, City, State, 
  ZipCode, Country, IsDefault
)
```

### API Response Format
```typescript
interface OrderResponse {
  success: boolean;
  message: string;
  data?: {
    order: Order;
    orders?: Order[];
  };
}

interface Order {
  id: number;
  userId: number;
  orderNumber: string;
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: Address;
  paymentMethod: string;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}
```

## Error Handling

### Backend Error Scenarios
1. **Database Connection Failures**: Retornar error 500 con mensaje descriptivo
2. **Invalid Order Data**: Validar datos y retornar error 400
3. **Unauthorized Access**: Verificar token JWT y retornar error 401
4. **Order Not Found**: Retornar error 404 cuando el pedido no existe
5. **Insufficient Stock**: Validar inventario antes de crear pedido

### Frontend Error Handling
1. **Network Errors**: Mostrar mensaje de conexión perdida
2. **Authentication Errors**: Redirigir a login
3. **Empty States**: Mostrar mensaje cuando no hay pedidos
4. **Loading States**: Indicadores de carga durante peticiones API

## Testing Strategy

### Backend Testing
1. **Unit Tests**: Probar funciones del `orderService.js`
   - Crear pedido con datos válidos
   - Validar datos de entrada
   - Manejo de errores de base de datos

2. **Integration Tests**: Probar endpoints de la API
   - POST /api/orders con datos completos
   - GET /api/orders/user con usuario autenticado
   - Verificar respuestas y códigos de estado

3. **Database Tests**: Verificar operaciones CRUD
   - Inserción correcta en tablas Orders y OrderItems
   - Consultas con JOINs para obtener datos completos
   - Actualización de estados de pedidos

### Frontend Testing
1. **Service Tests**: Probar `OrderService`
   - Llamadas HTTP correctas
   - Manejo de respuestas exitosas y errores
   - Transformación de datos

2. **Component Tests**: Probar `OrdersPage`
   - Carga de pedidos al inicializar
   - Filtrado por estado
   - Navegación y acciones de botones

3. **Integration Tests**: Probar flujo completo
   - Crear pedido desde checkout
   - Visualizar pedido en "Mis Pedidos"
   - Actualizar estado desde admin

## Implementation Flow

### Phase 1: Backend Implementation
1. Crear `backend/services/orderService.js`
2. Crear `backend/routes/orders.js`
3. Registrar rutas en `server.js`
4. Probar endpoints con herramientas como Postman

### Phase 2: Frontend Integration
1. Modificar `OrdersPage` para usar `OrderService`
2. Eliminar datos mock
3. Implementar manejo de estados de carga y error
4. Probar funcionalidad completa

### Phase 3: Testing & Validation
1. Crear pedidos de prueba
2. Verificar persistencia en base de datos
3. Validar que los datos se muestren correctamente
4. Probar diferentes estados de pedidos

## Security Considerations

1. **Authentication**: Todos los endpoints requieren JWT válido
2. **Authorization**: Los usuarios solo pueden ver sus propios pedidos
3. **Data Validation**: Validar todos los datos de entrada
4. **SQL Injection Prevention**: Usar parámetros preparados
5. **Rate Limiting**: Aplicar límites a la creación de pedidos