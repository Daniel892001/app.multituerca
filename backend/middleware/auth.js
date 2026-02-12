const jwt = require('jsonwebtoken');
const database = require('../config/database');

const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Token de acceso requerido' 
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Verificar si el token existe en la base de datos y no ha expirado
        const result = await database.query(`
            SELECT c.ClienteID as Id, c.Email, c.Nombre, c.Apellido, c.Telefono, c.IsActive,
                   r.RoleName, r.Permissions, us.ExpiresAt
            FROM Clientes c
            INNER JOIN UserSessions us ON c.ClienteID = us.UserId
            LEFT JOIN Roles r ON c.RoleID = r.RoleID
            WHERE c.ClienteID = @userId AND us.Token = @token AND us.ExpiresAt > GETDATE()
        `, {
            userId: decoded.userId,
            token: token
        });

        if (result.recordset.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Token inválido o expirado' 
            });
        }

        const user = result.recordset[0];

        // Verificar que el usuario esté activo
        if (!user.IsActive) {
            return res.status(401).json({
                success: false,
                message: 'Cuenta desactivada'
            });
        }

        // Verificar que el usuario tenga un rol asignado
        if (!user.RoleName) {
            return res.status(401).json({
                success: false,
                message: 'Tu cuenta está pendiente de aprobación por un administrador'
            });
        }

        req.user = {
            userId: user.Id,
            email: user.Email,
            nombre: user.Nombre,
            apellido: user.Apellido,
            telefono: user.Telefono,
            role: user.RoleName,
            permissions: user.Permissions ? JSON.parse(user.Permissions) : {}
        };

        next();
    } catch (error) {
        console.error('Error en autenticación:', error);
        return res.status(403).json({ 
            success: false, 
            message: 'Token inválido' 
        });
    }
};

const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Usuario no autenticado' 
            });
        }

        const userRole = req.user.role;
        const allowedRoles = Array.isArray(roles) ? roles : [roles];

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({ 
                success: false, 
                message: 'No tienes permisos para acceder a este recurso' 
            });
        }

        next();
    };
};

// Middleware para verificar permisos específicos
const requirePermission = (resource, action) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no autenticado'
            });
        }

        const permissions = req.user.permissions;
        const resourcePermission = permissions[resource];

        if (!resourcePermission) {
            return res.status(403).json({
                success: false,
                message: `Sin permisos para el recurso: ${resource}`
            });
        }

        // Verificar el nivel de permiso
        const hasPermission = 
            resourcePermission === 'full' || 
            resourcePermission === action ||
            (action === 'read' && ['read', 'write', 'full'].includes(resourcePermission)) ||
            (action === 'write' && ['write', 'full'].includes(resourcePermission));

        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: `Sin permisos para la acción: ${action} en ${resource}`
            });
        }

        next();
    };
};

module.exports = {
    authenticateToken,
    requireRole,
    requirePermission
};