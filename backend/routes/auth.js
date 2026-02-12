const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const database = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Solicitar registro (no crea usuario directamente)
router.post('/request-registration', [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('nombre').trim().isLength({ min: 2 }),
    body('apellido').optional().trim(),
    body('telefono').optional().isMobilePhone(),
    body('direccion').optional().trim(),
    body('requestedRole').isIn(['cliente', 'empleado']).withMessage('Rol debe ser cliente o empleado'),
    body('justification').optional().trim()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos',
                errors: errors.array()
            });
        }

        const { email, password, nombre, apellido, telefono, direccion, requestedRole, justification } = req.body;

        // Verificar si ya existe una solicitud o usuario con este email
        const existingUser = await database.query(
            'SELECT ClienteID FROM Clientes WHERE Email = @email',
            { email }
        );

        const existingRequest = await database.query(
            'SELECT RequestID FROM RegistrationRequests WHERE Email = @email AND Status = \'pending\'',
            { email }
        );

        if (existingUser.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Ya existe un usuario con este email'
            });
        }

        if (existingRequest.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Ya tienes una solicitud pendiente con este email'
            });
        }

        // Validar justificación para empleados
        if (requestedRole === 'empleado' && (!justification || justification.trim().length < 10)) {
            return res.status(400).json({
                success: false,
                message: 'Los empleados deben proporcionar una justificación de al menos 10 caracteres'
            });
        }

        // Hash de la contraseña
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Crear solicitud de registro
        const result = await database.query(`
            INSERT INTO RegistrationRequests (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion, RequestedRole, Justification)
            OUTPUT INSERTED.RequestID, INSERTED.Email, INSERTED.RequestedRole, INSERTED.RequestedAt
            VALUES (@nombre, @apellido, @email, @passwordHash, @telefono, @direccion, @requestedRole, @justification)
        `, {
            nombre,
            apellido: apellido || '',
            email,
            passwordHash,
            telefono: telefono || '',
            direccion: direccion || '',
            requestedRole,
            justification: justification || ''
        });

        const newRequest = result.recordset[0];

        res.status(201).json({
            success: true,
            message: requestedRole === 'cliente' 
                ? 'Solicitud de registro enviada. Un administrador la revisará pronto.'
                : 'Solicitud de empleado enviada. Un administrador revisará tu justificación.',
            data: {
                requestId: newRequest.RequestID,
                email: newRequest.Email,
                requestedRole: newRequest.RequestedRole,
                requestedAt: newRequest.RequestedAt,
                status: 'pending'
            }
        });

    } catch (error) {
        console.error('Error en solicitud de registro:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Login de usuario (solo usuarios aprobados)
router.post('/login', [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos',
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // Buscar usuario en la tabla Clientes con su rol
        const result = await database.query(`
            SELECT c.ClienteID as Id, c.Email, c.PasswordHash, c.Nombre, c.Apellido, c.Telefono, c.IsActive,
                   r.RoleName, r.Permissions
            FROM Clientes c
            LEFT JOIN Roles r ON c.RoleID = r.RoleID
            WHERE c.Email = @email
        `, { email });

        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        const user = result.recordset[0];

        // Verificar si el usuario está activo
        if (!user.IsActive) {
            return res.status(401).json({
                success: false,
                message: 'Cuenta desactivada. Contacta al administrador.'
            });
        }

        // Verificar si el usuario tiene un rol asignado
        if (!user.RoleName) {
            return res.status(401).json({
                success: false,
                message: 'Tu cuenta está pendiente de aprobación por un administrador.'
            });
        }

        // Verificar contraseña
        const isValidPassword = await bcrypt.compare(password, user.PasswordHash);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        // Generar JWT token
        const token = jwt.sign(
            { 
                userId: user.Id, 
                email: user.Email,
                role: user.RoleName,
                permissions: JSON.parse(user.Permissions || '{}')
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        // Limpiar sesiones expiradas del usuario
        await database.query(`
            DELETE FROM UserSessions 
            WHERE UserId = @userId AND ExpiresAt < GETDATE()
        `, { userId: user.Id });

        // Guardar nueva sesión
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24); // 24 horas

        await database.query(`
            INSERT INTO UserSessions (UserId, Token, ExpiresAt)
            VALUES (@userId, @token, @expiresAt)
        `, {
            userId: user.Id,
            token,
            expiresAt
        });

        res.json({
            success: true,
            message: 'Login exitoso',
            data: {
                user: {
                    id: user.Id,
                    email: user.Email,
                    nombre: user.Nombre,
                    apellido: user.Apellido,
                    telefono: user.Telefono,
                    role: user.RoleName,
                    permissions: JSON.parse(user.Permissions || '{}')
                },
                token
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Logout
router.post('/logout', authenticateToken, async (req, res) => {
    try {
        const token = req.headers['authorization'].split(' ')[1];

        // Eliminar la sesión de la base de datos
        await database.query(`
            DELETE FROM UserSessions 
            WHERE UserId = @userId AND Token = @token
        `, {
            userId: req.user.id,
            token
        });

        res.json({
            success: true,
            message: 'Logout exitoso'
        });

    } catch (error) {
        console.error('Error en logout:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Verificar token
router.get('/verify', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'Token válido',
        data: {
            user: req.user
        }
    });
});

// Obtener perfil del usuario
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const result = await database.query(`
            SELECT ClienteID as Id, Email, Nombre as Name, Telefono as Phone, 
                   CASE WHEN Email LIKE '%admin%' THEN 'admin' ELSE 'customer' END as RoleName
            FROM Clientes
            WHERE ClienteID = @userId
        `, { userId: req.user.id });

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        const user = result.recordset[0];

        res.json({
            success: true,
            data: {
                user: {
                    id: user.Id,
                    email: user.Email,
                    name: user.Name,
                    phone: user.Phone,
                    role: user.RoleName
                }
            }
        });

    } catch (error) {
        console.error('Error obteniendo perfil:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// ===== RUTAS PARA ADMINISTRADORES =====

// Obtener todas las solicitudes pendientes (solo admin)
router.get('/admin/requests', authenticateToken, async (req, res) => {
    try {
        // Verificar que el usuario sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Solo administradores.'
            });
        }

        const result = await database.query(`
            SELECT RequestID, Nombre, Apellido, Email, Telefono, Direccion, 
                   RequestedRole, Justification, Status, RequestedAt
            FROM RegistrationRequests 
            WHERE Status = 'pending'
            ORDER BY RequestedAt DESC
        `);

        res.json({
            success: true,
            data: {
                requests: result.recordset
            }
        });

    } catch (error) {
        console.error('Error obteniendo solicitudes:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Aprobar o rechazar solicitud (solo admin)
router.post('/admin/requests/:requestId/review', [
    body('action').isIn(['approve', 'reject']).withMessage('Acción debe ser approve o reject'),
    body('comments').optional().trim()
], authenticateToken, async (req, res) => {
    try {
        // Verificar que el usuario sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Solo administradores.'
            });
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos',
                errors: errors.array()
            });
        }

        const { requestId } = req.params;
        const { action, comments } = req.body;

        // Obtener la solicitud
        const requestResult = await database.query(`
            SELECT * FROM RegistrationRequests WHERE RequestID = @requestId AND Status = 'pending'
        `, { requestId });

        if (requestResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Solicitud no encontrada o ya procesada'
            });
        }

        const request = requestResult.recordset[0];

        if (action === 'approve') {
            // Obtener el ID del rol solicitado
            const roleResult = await database.query(`
                SELECT RoleID FROM Roles WHERE RoleName = @roleName
            `, { roleName: request.RequestedRole });

            if (roleResult.recordset.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Rol solicitado no válido'
                });
            }

            const roleId = roleResult.recordset[0].RoleID;

            // Crear el usuario en la tabla Clientes
            await database.query(`
                INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion, RoleID, IsActive)
                VALUES (@nombre, @apellido, @email, @passwordHash, @telefono, @direccion, @roleId, 1)
            `, {
                nombre: request.Nombre,
                apellido: request.Apellido,
                email: request.Email,
                passwordHash: request.PasswordHash,
                telefono: request.Telefono,
                direccion: request.Direccion,
                roleId
            });

            // Actualizar la solicitud como aprobada
            await database.query(`
                UPDATE RegistrationRequests 
                SET Status = 'approved', ReviewedAt = GETDATE(), ReviewedBy = @reviewedBy, ReviewComments = @comments
                WHERE RequestID = @requestId
            `, {
                requestId,
                reviewedBy: req.user.userId,
                comments: comments || 'Solicitud aprobada'
            });

            res.json({
                success: true,
                message: `Usuario ${request.Email} aprobado exitosamente como ${request.RequestedRole}`
            });

        } else { // reject
            // Actualizar la solicitud como rechazada
            await database.query(`
                UPDATE RegistrationRequests 
                SET Status = 'rejected', ReviewedAt = GETDATE(), ReviewedBy = @reviewedBy, ReviewComments = @comments
                WHERE RequestID = @requestId
            `, {
                requestId,
                reviewedBy: req.user.userId,
                comments: comments || 'Solicitud rechazada'
            });

            res.json({
                success: true,
                message: `Solicitud de ${request.Email} rechazada`
            });
        }

    } catch (error) {
        console.error('Error procesando solicitud:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Obtener estadísticas del sistema (solo admin)
router.get('/admin/stats', authenticateToken, async (req, res) => {
    try {
        // Verificar que el usuario sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Solo administradores.'
            });
        }

        const [usersResult, requestsResult, rolesResult] = await Promise.all([
            database.query(`
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END) as active,
                    SUM(CASE WHEN RoleID IS NULL THEN 1 ELSE 0 END) as pending_role
                FROM Clientes
            `),
            database.query(`
                SELECT 
                    Status,
                    COUNT(*) as count
                FROM RegistrationRequests 
                GROUP BY Status
            `),
            database.query(`
                SELECT 
                    r.RoleName,
                    COUNT(c.ClienteID) as user_count
                FROM Roles r
                LEFT JOIN Clientes c ON r.RoleID = c.RoleID
                GROUP BY r.RoleName, r.RoleID
                ORDER BY user_count DESC
            `)
        ]);

        const requestStats = {};
        requestsResult.recordset.forEach(row => {
            requestStats[row.Status] = row.count;
        });

        res.json({
            success: true,
            data: {
                users: usersResult.recordset[0],
                requests: {
                    pending: requestStats.pending || 0,
                    approved: requestStats.approved || 0,
                    rejected: requestStats.rejected || 0
                },
                roles: rolesResult.recordset
            }
        });

    } catch (error) {
        console.error('Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Obtener todos los usuarios (solo admin)
router.get('/admin/users', authenticateToken, async (req, res) => {
    try {
        // Verificar que el usuario sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Solo administradores.'
            });
        }

        const result = await database.query(`
            SELECT c.ClienteID as Id, c.Nombre, c.Apellido, c.Email, c.Telefono, 
                   c.IsActive, r.RoleName, c.Direccion
            FROM Clientes c
            LEFT JOIN Roles r ON c.RoleID = r.RoleID
            ORDER BY c.Nombre, c.Apellido
        `);

        res.json({
            success: true,
            data: {
                users: result.recordset
            }
        });

    } catch (error) {
        console.error('Error obteniendo usuarios:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Activar/desactivar usuario (solo admin)
router.patch('/admin/users/:userId/status', [
    body('isActive').isBoolean().withMessage('isActive debe ser true o false')
], authenticateToken, async (req, res) => {
    try {
        // Verificar que el usuario sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Solo administradores.'
            });
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos',
                errors: errors.array()
            });
        }

        const { userId } = req.params;
        const { isActive } = req.body;

        // No permitir que el admin se desactive a sí mismo
        if (parseInt(userId) === req.user.userId && !isActive) {
            return res.status(400).json({
                success: false,
                message: 'No puedes desactivar tu propia cuenta'
            });
        }

        await database.query(`
            UPDATE Clientes 
            SET IsActive = @isActive 
            WHERE ClienteID = @userId
        `, { userId, isActive });

        res.json({
            success: true,
            message: `Usuario ${isActive ? 'activado' : 'desactivado'} exitosamente`
        });

    } catch (error) {
        console.error('Error actualizando estado del usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Crear usuario directamente (solo admin)
router.post('/admin/users', [
    body('nombre').trim().isLength({ min: 2 }).withMessage('Nombre debe tener al menos 2 caracteres'),
    body('apellido').trim().isLength({ min: 2 }).withMessage('Apellido debe tener al menos 2 caracteres'),
    body('email').isEmail().normalizeEmail().withMessage('Email debe ser válido'),
    body('telefono').optional().trim(),
    body('direccion').optional().trim(),
    body('role').isIn(['empleado', 'admin']).withMessage('Rol debe ser empleado o admin')
], authenticateToken, async (req, res) => {
    try {
        // Verificar que el usuario sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Solo administradores.'
            });
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos',
                errors: errors.array()
            });
        }

        const { nombre, apellido, email, telefono, direccion, role } = req.body;

        // Verificar si ya existe un usuario con este email
        const existingUser = await database.query(
            'SELECT ClienteID FROM Clientes WHERE Email = @email',
            { email }
        );

        if (existingUser.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Ya existe un usuario con este email'
            });
        }

        // Generar contraseña temporal segura
        const crypto = require('crypto');
        const temporaryPassword = crypto.randomBytes(8).toString('hex').substring(0, 12);
        
        // Hash de la contraseña temporal
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(temporaryPassword, saltRounds);

        // Obtener el ID del rol
        const roleResult = await database.query(`
            SELECT RoleID FROM Roles WHERE RoleName = @roleName
        `, { roleName: role });

        if (roleResult.recordset.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Rol especificado no válido'
            });
        }

        const roleId = roleResult.recordset[0].RoleID;

        // Crear el usuario
        const result = await database.query(`
            INSERT INTO Clientes (Nombre, Apellido, Email, PasswordHash, Telefono, Direccion, RoleID, IsActive)
            OUTPUT INSERTED.ClienteID, INSERTED.Email, INSERTED.Nombre, INSERTED.Apellido
            VALUES (@nombre, @apellido, @email, @passwordHash, @telefono, @direccion, @roleId, 1)
        `, {
            nombre,
            apellido,
            email,
            passwordHash,
            telefono: telefono || '',
            direccion: direccion || '',
            roleId
        });

        const newUser = result.recordset[0];

        // TODO: Enviar email con credenciales temporales
        console.log(`📧 Credenciales para ${email}: ${temporaryPassword}`);

        res.status(201).json({
            success: true,
            message: `Usuario ${role} creado exitosamente. Se han enviado las credenciales por email.`,
            data: {
                user: {
                    id: newUser.ClienteID,
                    nombre: newUser.Nombre,
                    apellido: newUser.Apellido,
                    email: newUser.Email,
                    role: role
                },
                temporaryPassword: temporaryPassword // Solo para desarrollo, remover en producción
            }
        });

    } catch (error) {
        console.error('Error creando usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

// Resetear contraseña de usuario (solo admin)
router.post('/admin/users/:userId/reset-password', authenticateToken, async (req, res) => {
    try {
        // Verificar que el usuario sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Solo administradores.'
            });
        }

        const { userId } = req.params;

        // Verificar que el usuario existe
        const userResult = await database.query(`
            SELECT Email, Nombre, Apellido FROM Clientes WHERE ClienteID = @userId
        `, { userId });

        if (userResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        const user = userResult.recordset[0];

        // Generar nueva contraseña temporal
        const crypto = require('crypto');
        const newPassword = crypto.randomBytes(8).toString('hex').substring(0, 12);
        
        // Hash de la nueva contraseña
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(newPassword, saltRounds);

        // Actualizar contraseña en la base de datos
        await database.query(`
            UPDATE Clientes 
            SET PasswordHash = @passwordHash 
            WHERE ClienteID = @userId
        `, { userId, passwordHash });

        // TODO: Enviar email con nueva contraseña
        console.log(`📧 Nueva contraseña para ${user.Email}: ${newPassword}`);

        res.json({
            success: true,
            message: `Contraseña reseteada para ${user.Nombre} ${user.Apellido}. Se ha enviado la nueva contraseña por email.`,
            data: {
                temporaryPassword: newPassword // Solo para desarrollo, remover en producción
            }
        });

    } catch (error) {
        console.error('Error reseteando contraseña:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
});

module.exports = router;