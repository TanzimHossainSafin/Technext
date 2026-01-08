#!/bin/bash

# Database setup script
DB_NAME="url_shortener"
DB_USER="${DB_USER:-$(whoami)}"
DB_PASSWORD="${DB_PASSWORD:-}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

echo "Setting up database and environment..."

# Create database if it doesn't exist
echo "Creating database '$DB_NAME'..."
createdb "$DB_NAME" 2>/dev/null || echo "Database might already exist or need manual creation"

# Generate JWT secret
JWT_SECRET=$(openssl rand -hex 32)

# Create .env file
cat > .env << EOF
PORT=8000
DATABASE_URL=postgresql://${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}
JWT_SECRET=${JWT_SECRET}
FRONTEND_URL=http://localhost:3000
EOF

echo ""
echo "✅ .env file created successfully!"
echo ""
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo ""
echo "Next steps:"
echo "1. Run migrations: npm run migrate"
echo "2. Start server: npm run dev"
echo ""


