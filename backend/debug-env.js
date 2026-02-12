require('dotenv').config();

console.log('🔍 Verificando variables de entorno...');
console.log('📁 Directorio actual:', process.cwd());
console.log('📄 Archivo .env existe:', require('fs').existsSync('.env'));
console.log('📄 Archivo backend/.env existe:', require('fs').existsSync('backend/.env'));

console.log('\n🔧 Variables de entorno cargadas:');
console.log('DB_SERVER:', process.env.DB_SERVER);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_DATABASE:', process.env.DB_DATABASE);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***OCULTA***' : 'NO DEFINIDA');
console.log('DB_ENCRYPT:', process.env.DB_ENCRYPT);
console.log('DB_TRUST_SERVER_CERTIFICATE:', process.env.DB_TRUST_SERVER_CERTIFICATE);

// Intentar cargar el .env desde backend/
console.log('\n🔄 Intentando cargar desde backend/.env...');
require('dotenv').config({ path: 'backend/.env' });

console.log('\n🔧 Variables después de cargar backend/.env:');
console.log('DB_SERVER:', process.env.DB_SERVER);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_DATABASE:', process.env.DB_DATABASE);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***OCULTA***' : 'NO DEFINIDA');