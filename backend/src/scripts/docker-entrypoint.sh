#!/bin/sh
set -e

echo "========================================"
echo "Iniciando container do backend..."
echo "Aplicando migrações do Prisma..."

./node_modules/.bin/prisma generate
./node_modules/.bin/prisma migrate dev --name init

echo "Migrações aplicadas com sucesso."
echo "Iniciando o servidor Node.js..."

exec "$@"