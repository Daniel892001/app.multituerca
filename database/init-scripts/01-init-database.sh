#!/bin/bash

# Esperar a que SQL Server esté listo
echo "Esperando a que SQL Server esté listo..."
sleep 30

# Ejecutar el script de inicialización de la base de datos
echo "Inicializando base de datos MundiTuerca..."

/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P $SA_PASSWORD -d master -i /usr/src/app/init-scripts/sql-server-schema.sql

echo "Base de datos inicializada correctamente"