# Requirements Document

## Introduction

Esta especificación define los requisitos para solucionar el problema de conexión entre la aplicación frontend y la base de datos de pedidos. Actualmente, la aplicación muestra "Error al cargar pedidos" y "No hay pedidos" aunque existen datos en la tabla `Pedidos` de SQL Server. El problema radica en que el código del backend está configurado para usar tablas con nombres en inglés (`Orders`, `OrderItems`) mientras que la base de datos real usa nombres en español (`Pedidos`).

## Requirements

### Requirement 1

**User Story:** Como usuario autenticado, quiero ver mis pedidos existentes en la aplicación para poder revisar mi historial de compras.

#### Acceptance Criteria

1. WHEN el usuario navega a "Mis Pedidos" THEN el sistema SHALL cargar y mostrar los pedidos existentes de la base de datos
2. WHEN existen pedidos en la tabla `Pedidos` THEN el sistema SHALL mostrar la lista de pedidos correctamente
3. WHEN no hay errores de conexión THEN el sistema SHALL eliminar el mensaje "Error al cargar pedidos"

### Requirement 2

**User Story:** Como desarrollador, quiero que el backend se conecte correctamente a las tablas existentes en la base de datos para evitar errores de consulta.

#### Acceptance Criteria

1. WHEN el backend ejecuta consultas de pedidos THEN el sistema SHALL usar los nombres correctos de tablas (`Pedidos` en lugar de `Orders`)
2. WHEN se consultan los campos de la tabla THEN el sistema SHALL mapear correctamente los nombres de columnas
3. WHEN se ejecutan las consultas SQL THEN el sistema SHALL retornar datos válidos sin errores

### Requirement 3

**User Story:** Como usuario, quiero ver la información completa de mis pedidos incluyendo fecha, estado, total y productos para tener visibilidad completa.

#### Acceptance Criteria

1. WHEN se cargan los pedidos THEN el sistema SHALL mostrar PedidoID, fecha, ClienteID, total, estado, ciudad y método de pago
2. WHEN se muestra un pedido THEN el sistema SHALL formatear correctamente las fechas y montos
3. WHEN se presenta la información THEN el sistema SHALL mapear correctamente los estados de pedidos

### Requirement 4

**User Story:** Como usuario, quiero que los contadores de pedidos por estado funcionen correctamente para tener una vista rápida de mis pedidos.

#### Acceptance Criteria

1. WHEN se cargan los pedidos THEN el sistema SHALL contar correctamente los pedidos por estado (Pendiente, Pagado, Enviado, Entregado)
2. WHEN se muestran los contadores THEN el sistema SHALL actualizar los badges con los números correctos
3. WHEN se filtra por estado THEN el sistema SHALL mostrar solo los pedidos del estado seleccionado

### Requirement 5

**User Story:** Como usuario, quiero que el sistema maneje correctamente los errores de conexión y me proporcione información útil cuando algo falle.

#### Acceptance Criteria

1. WHEN hay un error de conexión THEN el sistema SHALL mostrar un mensaje de error claro y útil
2. WHEN falla una consulta THEN el sistema SHALL registrar el error en los logs para debugging
3. WHEN se produce un error THEN el sistema SHALL proporcionar un botón "Reintentar" funcional
4. WHEN se recupera la conexión THEN el sistema SHALL cargar los datos automáticamente

### Requirement 6

**User Story:** Como administrador del sistema, quiero que las consultas sean eficientes y no afecten el rendimiento de la base de datos.

#### Acceptance Criteria

1. WHEN se ejecutan consultas de pedidos THEN el sistema SHALL usar índices apropiados para optimizar el rendimiento
2. WHEN se cargan múltiples pedidos THEN el sistema SHALL limitar la cantidad de registros por página
3. WHEN se consultan datos relacionados THEN el sistema SHALL usar JOINs eficientes
4. WHEN se accede frecuentemente THEN el sistema SHALL implementar cache apropiado