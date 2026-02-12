const { exec } = require('child_process');

console.log('🔍 Verificando servicios de SQL Server...\n');

function runCommand(command, description) {
    return new Promise((resolve) => {
        console.log(`📋 ${description}:`);
        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.log(`❌ Error: ${error.message}`);
                resolve(false);
                return;
            }
            
            if (stderr) {
                console.log(`⚠️  Warning: ${stderr}`);
            }
            
            console.log(stdout);
            resolve(true);
        });
    });
}

async function checkServices() {
    console.log('🚀 Verificando estado de servicios SQL Server...\n');
    
    // Verificar servicios de SQL Server
    await runCommand(
        'sc query "MSSQL$SERVER1" 2>nul || sc query "MSSQLSERVER" 2>nul || echo "Servicio SQL Server no encontrado"',
        'Estado del servicio SQL Server'
    );
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Verificar SQL Server Browser
    await runCommand(
        'sc query "SQLBrowser" 2>nul || echo "Servicio SQL Browser no encontrado"',
        'Estado del servicio SQL Server Browser'
    );
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Verificar puertos en uso
    await runCommand(
        'netstat -an | findstr :1433',
        'Verificar si el puerto 1433 está en uso'
    );
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Listar instancias de SQL Server
    await runCommand(
        'sqlcmd -L 2>nul || echo "sqlcmd no disponible - instala SQL Server Command Line Tools"',
        'Listar instancias de SQL Server disponibles'
    );
    
    console.log('\n📝 Instrucciones para solucionar problemas comunes:');
    console.log('1. Si el servicio está detenido, ejecuta: net start "MSSQL$SERVER1"');
    console.log('2. Si SQL Browser está detenido, ejecuta: net start "SQLBrowser"');
    console.log('3. Verifica que TCP/IP esté habilitado en SQL Server Configuration Manager');
    console.log('4. Verifica que el puerto 1433 esté configurado y abierto');
    console.log('5. Verifica que la autenticación mixta esté habilitada');
}

checkServices().catch(console.error);