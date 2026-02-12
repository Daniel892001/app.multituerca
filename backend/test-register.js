const database = require('./config/database');
require('dotenv').config();

async function testRegistrationSystem() {
    console.log('🧪 Probando sistema de registro con solicitudes...\n');

    try {
        // Probar login del administrador
        console.log('1️⃣ Probando login del administrador...');
        const adminLogin = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'admin@mundituerca.com',
                password: 'admin123'
            })
        });

        if (adminLogin.ok) {
            const adminData = await adminLogin.json();
            console.log('✅ Login de administrador exitoso');
            console.log(`   Usuario: ${adminData.data.user.nombre} ${adminData.data.user.apellido}`);
            console.log(`   Rol: ${adminData.data.user.role}`);

            const adminToken = adminData.data.token;

            // Crear solicitud de cliente
            console.log('\n2️⃣ Creando solicitud de cliente...');
            const clientRequest = await fetch('http://localhost:3000/api/auth/request-registration', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nombre: 'Juan',
                    apellido: 'Pérez',
                    email: 'juan.perez@email.com',
                    password: 'cliente123',
                    telefono: '+593 99 123-4567',
                    direccion: 'Av. Principal 123',
                    requestedRole: 'cliente'
                })
            });

            if (clientRequest.ok) {
                const clientData = await clientRequest.json();
                console.log('✅ Solicitud de cliente creada');
                console.log(`   ID: ${clientData.data.requestId}`);
                console.log(`   Email: ${clientData.data.email}`);
            } else {
                const error = await clientRequest.json();
                console.log('❌ Error creando solicitud de cliente:', error.message);
            }

            // Crear solicitud de empleado
            console.log('\n3️⃣ Creando solicitud de empleado...');
            const employeeRequest = await fetch('http://localhost:3000/api/auth/request-registration', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nombre: 'María',
                    apellido: 'González',
                    email: 'maria.gonzalez@mundituerca.com',
                    password: 'empleado123',
                    telefono: '+593 99 987-6543',
                    direccion: 'Calle Secundaria 456',
                    requestedRole: 'empleado',
                    justification: 'Soy técnica en mecánica automotriz con 5 años de experiencia. Quiero unirme al equipo para ayudar con el inventario y atención al cliente.'
                })
            });

            if (employeeRequest.ok) {
                const employeeData = await employeeRequest.json();
                console.log('✅ Solicitud de empleado creada');
                console.log(`   ID: ${employeeData.data.requestId}`);
                console.log(`   Email: ${employeeData.data.email}`);
            } else {
                const error = await employeeRequest.json();
                console.log('❌ Error creando solicitud de empleado:', error.message);
            }

            // Obtener solicitudes pendientes
            console.log('\n4️⃣ Obteniendo solicitudes pendientes...');
            const pendingRequests = await fetch('http://localhost:3000/api/auth/admin/requests', {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            if (pendingRequests.ok) {
                const requestsData = await pendingRequests.json();
                console.log(`✅ ${requestsData.data.requests.length} solicitudes pendientes encontradas`);

                requestsData.data.requests.forEach((request, index) => {
                    console.log(`\n   Solicitud ${index + 1}:`);
                    console.log(`   - ID: ${request.RequestID}`);
                    console.log(`   - Nombre: ${request.Nombre} ${request.Apellido}`);
                    console.log(`   - Email: ${request.Email}`);
                    console.log(`   - Rol solicitado: ${request.RequestedRole}`);
                    console.log(`   - Justificación: ${request.Justification || 'N/A'}`);
                    console.log(`   - Fecha: ${new Date(request.RequestedAt).toLocaleString()}`);
                });

                // Aprobar la primera solicitud si existe
                if (requestsData.data.requests.length > 0) {
                    const firstRequest = requestsData.data.requests[0];
                    console.log(`\n5️⃣ Aprobando solicitud de ${firstRequest.Email}...`);

                    const approveResponse = await fetch(`http://localhost:3000/api/auth/admin/requests/${firstRequest.RequestID}/review`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${adminToken}`
                        },
                        body: JSON.stringify({
                            action: 'approve',
                            comments: 'Solicitud aprobada automáticamente en prueba'
                        })
                    });

                    if (approveResponse.ok) {
                        const approveData = await approveResponse.json();
                        console.log('✅ Solicitud aprobada:', approveData.message);

                        // Probar login del usuario recién aprobado
                        console.log('\n6️⃣ Probando login del usuario aprobado...');
                        const userLogin = await fetch('http://localhost:3000/api/auth/login', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                email: firstRequest.Email,
                                password: firstRequest.RequestedRole === 'cliente' ? 'cliente123' : 'empleado123'
                            })
                        });

                        if (userLogin.ok) {
                            const userData = await userLogin.json();
                            console.log('✅ Login del usuario aprobado exitoso');
                            console.log(`   Usuario: ${userData.data.user.nombre} ${userData.data.user.apellido}`);
                            console.log(`   Rol: ${userData.data.user.role}`);
                            console.log(`   Permisos: ${JSON.stringify(userData.data.user.permissions, null, 2)}`);
                        } else {
                            const error = await userLogin.json();
                            console.log('❌ Error en login del usuario:', error.message);
                        }
                    } else {
                        const error = await approveResponse.json();
                        console.log('❌ Error aprobando solicitud:', error.message);
                    }
                }
            } else {
                const error = await pendingRequests.json();
                console.log('❌ Error obteniendo solicitudes:', error.message);
            }

            // Obtener estadísticas
            console.log('\n7️⃣ Obteniendo estadísticas del sistema...');
            const statsResponse = await fetch('http://localhost:3000/api/auth/admin/stats', {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            if (statsResponse.ok) {
                const statsData = await statsResponse.json();
                console.log('✅ Estadísticas obtenidas:');
                console.log(`   - Total usuarios: ${statsData.data.users.total}`);
                console.log(`   - Usuarios activos: ${statsData.data.users.active}`);
                console.log(`   - Solicitudes pendientes: ${statsData.data.requests.pending}`);
                console.log(`   - Solicitudes aprobadas: ${statsData.data.requests.approved}`);
                console.log(`   - Solicitudes rechazadas: ${statsData.data.requests.rejected}`);

                console.log('\n   Distribución por roles:');
                statsData.data.roles.forEach(role => {
                    console.log(`   - ${role.RoleName}: ${role.user_count} usuarios`);
                });
            }

        } else {
            const error = await adminLogin.json();
            console.log('❌ Error en login de administrador:', error.message);
        }

        console.log('\n🎉 Prueba del sistema de registro completada!');

    } catch (error) {
        console.error('❌ Error en la prueba:', error.message);
    }
}

// Función auxiliar para hacer requests HTTP
async function fetch(url, options = {}) {
    const https = require('https');
    const http = require('http');
    const urlParsed = new URL(url);

    return new Promise((resolve, reject) => {
        const requestOptions = {
            hostname: urlParsed.hostname,
            port: urlParsed.port,
            path: urlParsed.pathname + urlParsed.search,
            method: options.method || 'GET',
            headers: options.headers || {}
        };

        const client = urlParsed.protocol === 'https:' ? https : http;

        const req = client.request(requestOptions, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                resolve({
                    ok: res.statusCode >= 200 && res.statusCode < 300,
                    status: res.statusCode,
                    json: () => Promise.resolve(JSON.parse(data))
                });
            });
        });

        req.on('error', reject);

        if (options.body) {
            req.write(options.body);
        }

        req.end();
    });
}

// Ejecutar solo si el servidor está corriendo
console.log('⚠️  Asegúrate de que el servidor esté corriendo en http://localhost:3000');
console.log('   Ejecuta: npm start\n');

setTimeout(() => {
    testRegistrationSystem();
}, 2000);