# 🚀 WanderAI Setup Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 18+ installed
- ✅ PostgreSQL 14+ installed
- ✅ OpenAI API key ready
- ✅ npm or yarn installed

## Step-by-Step Setup

### 1. PostgreSQL Database Setup

#### Option A: Local PostgreSQL (Recommended for Development)

```bash
# Install PostgreSQL (if not installed)
# Ubuntu/Debian:
sudo apt update
sudo apt install postgresql postgresql-contrib

# MacOS (using Homebrew):
brew install postgresql@14
brew services start postgresql@14

# Start PostgreSQL service
sudo service postgresql start  # Linux
brew services start postgresql  # MacOS

# Create database and user
sudo -u postgres psql

# In PostgreSQL shell:
CREATE DATABASE wanderai;
CREATE USER wanderai_user WITH PASSWORD 'secure_password_123';
GRANT ALL PRIVILEGES ON DATABASE wanderai TO wanderai_user;
\q

# Initialize database schema
psql -U wanderai_user -d wanderai -f lib/db/schema.sql
```

#### Option B: Using Docker

```bash
# Run PostgreSQL in Docker
docker run --name wanderai-db \
  -e POSTGRES_DB=wanderai \
  -e POSTGRES_USER=wanderai_user \
  -e POSTGRES_PASSWORD=secure_password_123 \
  -p 5432:5432 \
  -d postgres:14

# Wait a few seconds, then initialize schema
docker exec -i wanderai-db psql -U wanderai_user -d wanderai < lib/db/schema.sql
```

#### Option C: Cloud PostgreSQL (Recommended for Production)

Use managed PostgreSQL services:
- **Vercel Postgres** - Easy integration with Vercel deployment
- **Supabase** - Free tier with 500MB storage
- **Railway** - Simple deployment with PostgreSQL
- **Neon** - Serverless PostgreSQL
- **AWS RDS** - Enterprise-grade PostgreSQL

For cloud services, get the connection string and update `.env`:
```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname?sslmode=require
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your credentials
nano .env  # or use your preferred editor
```

Update the following values:
```env
# Get your OpenAI API key from https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-actual-api-key-here

# Update with your PostgreSQL connection
DATABASE_URL=postgresql://wanderai_user:secure_password_123@localhost:5432/wanderai

# Generate a secure JWT secret (use a random string generator)
JWT_SECRET=your_very_secure_random_string_here

# App URL (change for production)
NEXT_PUBLIC_APP_URL=http://localhost:3000

NODE_ENV=development
```

### 3. Install Dependencies

```bash
npm install
```

This will install:
- Next.js, React, TypeScript
- PostgreSQL client (pg)
- Authentication libs (bcryptjs, jsonwebtoken)
- OpenAI SDK
- Tailwind CSS
- And all other dependencies

### 4. Build the Application

```bash
npm run build
```

This compiles TypeScript and prepares the production build.

### 5. Start the Development Server

```bash
# Clean any process on port 3000
npm run clean-port

# Start using PM2 (recommended)
pm2 start ecosystem.config.cjs

# Check status
pm2 list

# View logs
pm2 logs wanderai --nostream

# Restart if needed
pm2 restart wanderai

# Stop when done
pm2 stop wanderai
pm2 delete wanderai
```

**OR start directly with Next.js:**
```bash
npm run dev:sandbox  # For sandbox environment (0.0.0.0:3000)
# OR
npm run dev          # For local machine (localhost:3000)
```

### 6. Verify Installation

Open browser and test:
- Homepage: http://localhost:3000
- Register: http://localhost:3000/register
- Login: http://localhost:3000/login

Or test with curl:
```bash
# Test server is running
curl http://localhost:3000

# Test API health
curl http://localhost:3000/api/auth/me
```

## Common Issues & Solutions

### Issue: PostgreSQL Connection Failed

**Error**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solutions**:
1. Check PostgreSQL is running:
   ```bash
   sudo service postgresql status
   # or
   pg_isready
   ```

2. Verify connection string in `.env`:
   ```bash
   psql "postgresql://wanderai_user:secure_password_123@localhost:5432/wanderai"
   ```

3. Check PostgreSQL logs:
   ```bash
   sudo tail -f /var/log/postgresql/postgresql-14-main.log
   ```

### Issue: OpenAI API Error

**Error**: `Failed to generate itinerary: OpenAI API key not configured`

**Solutions**:
1. Verify API key in `.env` is correct
2. Check OpenAI account has credits: https://platform.openai.com/account/usage
3. Test API key:
   ```bash
   curl https://api.openai.com/v1/models \
     -H "Authorization: Bearer $OPENAI_API_KEY"
   ```

### Issue: Port 3000 Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solutions**:
```bash
# Kill process on port 3000
npm run clean-port

# Or manually:
lsof -ti:3000 | xargs kill -9

# Or use different port:
PORT=3001 npm run dev
```

### Issue: Database Schema Not Initialized

**Error**: `relation "users" does not exist`

**Solutions**:
```bash
# Reinitialize schema
psql -U wanderai_user -d wanderai -f lib/db/schema.sql

# Or manually:
psql -U wanderai_user -d wanderai
\i lib/db/schema.sql
\dt  # List tables to verify
```

### Issue: npm Install Fails

**Error**: Various npm errors

**Solutions**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock
rm -rf node_modules package-lock.json

# Reinstall
npm install

# If still failing, try:
npm install --legacy-peer-deps
```

## Testing the Application

### 1. Create Test User

```bash
# Register via API
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123",
    "passport_country": "United States"
  }'
```

### 2. Generate Test Trip

1. Register/Login via browser
2. Go to dashboard
3. Click "Plan New Trip"
4. Fill form with test data
5. Wait for AI to generate itinerary (~10-30 seconds)

### 3. Database Verification

```bash
# Connect to database
psql -U wanderai_user -d wanderai

# Check users
SELECT id, email, name FROM users;

# Check trips
SELECT id, trip_name, destination, duration FROM trips;

# Exit
\q
```

## Production Deployment

### Deploy to Vercel

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Set up PostgreSQL**:
   - Use Vercel Postgres or external provider
   - Get connection string

3. **Configure environment variables** in Vercel dashboard:
   - OPENAI_API_KEY
   - DATABASE_URL
   - JWT_SECRET
   - NEXT_PUBLIC_APP_URL

4. **Deploy**:
   ```bash
   vercel --prod
   ```

5. **Initialize database**:
   ```bash
   # Connect to production database and run schema.sql
   psql "$DATABASE_URL" -f lib/db/schema.sql
   ```

### Deploy to Railway

1. **Create account** at https://railway.app
2. **Create new project** → Add PostgreSQL
3. **Deploy from GitHub** or CLI
4. **Add environment variables**
5. Railway auto-deploys on git push

### Deploy to Other Platforms

See detailed deployment guides for:
- AWS (EC2 + RDS)
- Google Cloud (App Engine + Cloud SQL)
- DigitalOcean (App Platform + Managed PostgreSQL)
- Heroku (Dyno + Heroku Postgres)

## Security Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to strong random string
- [ ] Use strong PostgreSQL passwords
- [ ] Enable SSL for database connections
- [ ] Set NODE_ENV=production
- [ ] Review and restrict CORS settings
- [ ] Enable rate limiting on APIs
- [ ] Set up monitoring and logging
- [ ] Regular security updates for dependencies
- [ ] Backup database regularly

## Performance Optimization

- Enable PostgreSQL connection pooling
- Add Redis for session storage (optional)
- Use CDN for static assets
- Enable Gzip compression
- Optimize images
- Implement lazy loading
- Add database indexes as needed

## Monitoring & Maintenance

```bash
# Check application logs
pm2 logs wanderai

# Monitor CPU/Memory
pm2 monit

# Database performance
psql -U wanderai_user -d wanderai
SELECT pg_stat_statements_reset();  # Reset stats
SELECT query, calls, total_time FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;

# Application health check
curl http://localhost:3000/api/auth/me
```

## Getting Help

If you encounter issues:
1. Check this guide's troubleshooting section
2. Review application logs (`pm2 logs`)
3. Check database logs
4. Review README.md for API documentation
5. Contact development team

## Next Steps

After successful setup:
1. ✅ Complete trip planner form components
2. ✅ Build trip detail view with itinerary display
3. ✅ Implement PDF export functionality
4. ✅ Add service worker for PWA
5. ✅ Optimize performance for Lighthouse score 90+
6. ✅ Deploy to production

---

**Setup completed? Start planning trips!** 🌍✈️
