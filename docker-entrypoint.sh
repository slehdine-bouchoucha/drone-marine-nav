#!/bin/sh
set -e

echo "Seeding database if empty..."
node dist/src/config/seed/seed.js || true

echo "Starting server..."
exec node dist/src/index.js
