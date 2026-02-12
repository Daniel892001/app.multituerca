# Design Document

## Overview

El problema principal es una discrepancia entre el esquema de base de datos definido en el código (tablas en inglés) y la implementación real en SQL Server (tablas en español). El backend está intentando consultar tablas `Orders` y `OrderItems` que no existen, mientras que los datos reales están en la tabla `Pedidos`. Esta especificación diseña la solución para mapear correctamente las consultas a la estructura real de la base de datos.

## Architecture

### Current Problem Analysis
```
Backend Code (orderService.js) → Queries "Orders" table → Table doesn't exist → Error
Real Database → Has "Pedidos" table with data → Not being accessed
```

### Solution Architecture
```
Backend Code → Updated queries → "Pedidos" table → Successful data retrieval
Frontend → Receives correct data → Displays orders properly
```

### Database Schema Mapping

#### Current Schema (Code)
```sql
Orders (Id, UserId, OrderNumber, Total, Status, ShippingAddressId, PaymentMethod, Notes, CreatedAt, UpdatedAt)
OrderItems (Id, OrderId, ProductId, Quantity, UnitPrice, TotalPrice)
```

#### Real Database Schema (Based on screenshot)
```sql
Pedidos (PedidoID, fecha, ClienteID, Total, Estado, ciudadp, metodoPago, direccionp)
```

## Components and Interfaces

### Updated OrderService Methods

#### 1. getUserOrders() Method
**Current Query:**
```sql
SELECT o.Id, o.OrderNumber, o.Total, o.Status, o.PaymentMethod, o.CreatedAt
FROM Orders o
WHERE o.UserId = @userId
```

**Updated Query:**
```sql
SELECT PedidoID as Id, fecha as CreatedAt, ClienteID as UserId, Total, Estado as Status, 
       metodoPago as PaymentMethod, ciudadp as City, direccionp as Address
FROM Pedidos 
WHERE ClienteID = @userId
```

#### 2. getAllOrders() Method (for admins)
**Updated Query:**
```sql
SELECT PedidoID as Id, fecha as CreatedAt, ClienteID as UserId, Total, Estado as Status,
       metodoPago as PaymentMethod, ciudadp as City, direccionp as Address
FROM Pedidos
ORDER BY fecha DESC
```

#### 3. getOrderById() Method
**Updated Query:**
```sql
SELECT PedidoID as Id, fecha as CreatedAt, ClienteID as UserId, Total, Estado as Status,
       metodoPago as PaymentMethod, ciudadp as City, direccionp as Address
FROM Pedidos
WHERE PedidoID = @orderId
```

### Data Mapping Strategy

#### Status Mapping
```javascript
const statusMapping = {
  'Pendiente': 'pending',
  'Pagado': 'confirmed', 
  'Enviado': 'shipped',
  'Entregado': 'delivered',
  'Cancelado': 'cancelled'
};
```

#### Payment Method Mapping
```javascript
const paymentMethodMapping = {
  'Tarjeta': 'card',
  'Efectivo': 'cash',
  'Transferencia': 'transfer',
  'Nequi': 'nequi',
  'Daviplata': 'daviplata'
};
```

## Data Models

### Updated Order Interface
```typescript
interface DatabaseOrder {
  PedidoID: number;
  fecha: Date;
  ClienteID: number;
  Total: number;
  Estado: string;
  ciudadp: string;
  metodoPago: string;
  direccionp: string;
}

interface MappedOrder {
  id: number;
  userId: number;
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: Date;
  paymentMethod: string;
  shippingAddress: {
    city: string;
    address: string;
  };
  items: OrderItem[]; // Will be empty for now, can be added later
}
```

### Service Response Format
```typescript
interface OrderServiceResponse {
  success: boolean;
  data: {
    orders: MappedOrder[];
  };
  message?: string;
}
```

## Error Handling

### Database Connection Errors
- Catch SQL connection failures
- Provide meaningful error messages
- Implement retry logic for transient failures

### Query Errors
- Handle cases where Pedidos table doesn't exist
- Validate column names exist before querying
- Provide fallback for missing data

### Data Mapping Errors
- Handle unknown status values
- Provide default values for missing fields
- Log mapping issues for debugging

## Testing Strategy

### Unit Tests
1. **Database Query Tests**
   - Test connection to Pedidos table
   - Verify column mapping works correctly
   - Test status and payment method mapping

2. **Service Method Tests**
   - Test getUserOrders with real data
   - Test getAllOrders for admin users
   - Test getOrderById with valid IDs

3. **Error Handling Tests**
   - Test behavior when table doesn't exist
   - Test handling of invalid user IDs
   - Test network connection failures

### Integration Tests
1. **End-to-End Order Loading**
   - Test complete flow from frontend to database
   - Verify orders display correctly in UI
   - Test filtering and sorting functionality

2. **User Authentication Integration**
   - Test orders load for authenticated users
   - Verify user can only see their own orders
   - Test admin can see all orders

## Implementation Approach

### Phase 1: Database Query Updates
1. Update orderService.js to use Pedidos table
2. Implement column name mapping
3. Add status and payment method mapping
4. Test basic query functionality

### Phase 2: Data Transformation
1. Create data mapping functions
2. Transform database results to expected format
3. Handle missing or null values
4. Add proper error handling

### Phase 3: Frontend Integration
1. Test updated service with frontend
2. Verify order display works correctly
3. Update status filtering logic
4. Test error handling in UI

### Phase 4: Testing and Optimization
1. Add comprehensive unit tests
2. Optimize database queries
3. Add logging for debugging
4. Performance testing with real data

## Technical Considerations

### Performance
- Use appropriate indexes on Pedidos table
- Limit query results with pagination
- Cache frequently accessed data
- Optimize JOIN operations if needed

### Security
- Validate user permissions for order access
- Sanitize input parameters
- Use parameterized queries to prevent SQL injection
- Implement proper authentication checks

### Scalability
- Design queries to handle large datasets
- Implement pagination for order lists
- Consider database connection pooling
- Plan for future table structure changes

### Maintainability
- Document column mapping clearly
- Use configuration for table/column names
- Implement consistent error handling
- Add comprehensive logging

## Migration Strategy

### Immediate Fix (Phase 1)
- Update queries to use existing Pedidos table
- Minimal changes to maintain functionality
- Quick deployment to resolve current errors

### Future Improvements (Phase 2)
- Standardize table and column names
- Implement proper order items relationship
- Add missing functionality like order details
- Optimize database schema if needed

## Monitoring and Logging

### Query Performance Monitoring
- Log query execution times
- Monitor database connection health
- Track error rates and types
- Alert on performance degradation

### Business Logic Monitoring
- Track order loading success rates
- Monitor user activity patterns
- Log data mapping issues
- Track API response times