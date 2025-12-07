#!/bin/bash
# WanderAI Database Setup Script

set -e  # Exit on error

echo "🚀 WanderAI Database Setup"
echo "=========================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}Error: PostgreSQL is not installed${NC}"
    echo "Please install PostgreSQL first:"
    echo "  Ubuntu/Debian: sudo apt install postgresql postgresql-contrib"
    echo "  MacOS: brew install postgresql@14"
    exit 1
fi

echo -e "${GREEN}✓ PostgreSQL is installed${NC}"

# Database configuration
DB_NAME="${DB_NAME:-wanderai}"
DB_USER="${DB_USER:-wanderai_user}"
DB_PASSWORD="${DB_PASSWORD:-secure_password_123}"

echo ""
echo "Database Configuration:"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo "  Password: $DB_PASSWORD"
echo ""

read -p "Continue with these settings? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 0
fi

echo ""
echo "📋 Step 1: Creating database and user..."

# Check if running as postgres user or need sudo
if [ "$USER" = "postgres" ]; then
    PSQL_CMD="psql"
else
    PSQL_CMD="sudo -u postgres psql"
fi

# Create database and user
$PSQL_CMD -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || echo -e "${YELLOW}Database already exists${NC}"
$PSQL_CMD -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null || echo -e "${YELLOW}User already exists${NC}"
$PSQL_CMD -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" 2>/dev/null

echo -e "${GREEN}✓ Database and user created${NC}"

echo ""
echo "📋 Step 2: Initializing schema..."

# Initialize schema
export PGPASSWORD=$DB_PASSWORD
psql -U $DB_USER -d $DB_NAME -f lib/db/schema.sql

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Schema initialized successfully${NC}"
else
    echo -e "${RED}✗ Schema initialization failed${NC}"
    exit 1
fi

echo ""
echo "📋 Step 3: Verifying installation..."

# Verify tables
TABLES=$(psql -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public';")

if [ "$TABLES" -ge 2 ]; then
    echo -e "${GREEN}✓ Tables created successfully${NC}"
    
    echo ""
    echo "Tables in database:"
    psql -U $DB_USER -d $DB_NAME -c "\dt"
else
    echo -e "${RED}✗ Table creation failed${NC}"
    exit 1
fi

echo ""
echo "📋 Step 4: Updating .env file..."

# Update .env file
if [ -f .env ]; then
    # Backup existing .env
    cp .env .env.backup
    echo -e "${YELLOW}Backed up existing .env to .env.backup${NC}"
fi

# Update DATABASE_URL in .env
DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME"

if [ -f .env ]; then
    # Update existing DATABASE_URL
    if grep -q "DATABASE_URL=" .env; then
        sed -i.bak "s|DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL|" .env
        rm -f .env.bak
    else
        echo "DATABASE_URL=$DATABASE_URL" >> .env
    fi
else
    # Create new .env from template
    cp .env.example .env
    sed -i.bak "s|DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL|" .env
    rm -f .env.bak
fi

echo -e "${GREEN}✓ .env file updated${NC}"

echo ""
echo "=========================="
echo -e "${GREEN}✅ Database setup complete!${NC}"
echo "=========================="
echo ""
echo "Connection details:"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo "  Host: localhost"
echo "  Port: 5432"
echo ""
echo "Connection string:"
echo "  $DATABASE_URL"
echo ""
echo "Next steps:"
echo "  1. Update OPENAI_API_KEY in .env file"
echo "  2. Update JWT_SECRET in .env file"
echo "  3. Run: npm install"
echo "  4. Run: npm run build"
echo "  5. Run: npm run dev:sandbox"
echo ""
echo "To test database connection:"
echo "  psql -U $DB_USER -d $DB_NAME"
echo ""

unset PGPASSWORD
