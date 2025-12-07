# ⚡ WanderAI Quick Start Guide

Get WanderAI running in 5 minutes!

## Prerequisites

- ✅ Node.js 18+ installed
- ✅ PostgreSQL 14+ installed and running
- ✅ OpenAI API key (get from https://platform.openai.com/api-keys)

## Quick Setup (5 Steps)

### 1️⃣ Install Dependencies

```bash
npm install
```

### 2️⃣ Setup Database (Automated)

```bash
# Run automated setup script
bash scripts/setup-db.sh

# This will:
# - Create 'wanderai' database
# - Create 'wanderai_user' user
# - Initialize schema with users and trips tables
# - Update .env file automatically
```

**Manual setup (if script fails):**
```bash
# Create database
sudo -u postgres psql -c "CREATE DATABASE wanderai;"
sudo -u postgres psql -c "CREATE USER wanderai_user WITH PASSWORD 'secure_password_123';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE wanderai TO wanderai_user;"

# Initialize schema
PGPASSWORD=secure_password_123 psql -U wanderai_user -d wanderai -f lib/db/schema.sql
```

### 3️⃣ Configure Environment

```bash
# Edit .env file
nano .env

# Add your OpenAI API key (REQUIRED):
OPENAI_API_KEY=sk-your-actual-api-key-here

# Other settings are pre-configured by setup script
```

### 4️⃣ Build Application

```bash
npm run build
```

### 5️⃣ Start Development Server

```bash
# Clean port (if needed)
npm run clean-port

# Start with PM2 (recommended)
pm2 start ecosystem.config.cjs

# View logs
pm2 logs wanderai --nostream

# OR start directly with Next.js
npm run dev:sandbox
```

## 🎉 Done! Access Your App

Open in browser:
- **Homepage**: http://localhost:3000
- **Register**: http://localhost:3000/register
- **Login**: http://localhost:3000/login
- **Dashboard**: http://localhost:3000/dashboard

## 🧪 Test with Sample User

1. Go to http://localhost:3000/register
2. Create account:
   - Name: Test User
   - Email: test@wanderai.com
   - Password: TestPass123
   - Passport Country: United States

3. Login and start planning trips!

## 🚨 Troubleshooting

### Database Connection Error?

```bash
# Check PostgreSQL is running
sudo service postgresql status

# Test connection
psql -U wanderai_user -d wanderai -c "SELECT 1;"
```

### OpenAI API Error?

```bash
# Verify API key in .env
grep OPENAI_API_KEY .env

# Test API key
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### Port 3000 in use?

```bash
# Kill process
npm run clean-port

# Or use different port
PORT=3001 npm run dev
```

## 📚 What's Next?

- Read [README.md](README.md) for full documentation
- See [SETUP.md](SETUP.md) for detailed setup guide
- Check [API Documentation](README.md#-api-documentation) for API usage

## 🛠️ PM2 Commands

```bash
pm2 list                    # List all apps
pm2 logs wanderai          # View logs (streaming)
pm2 logs wanderai --nostream  # View logs (static)
pm2 restart wanderai       # Restart app
pm2 stop wanderai          # Stop app
pm2 delete wanderai        # Remove from PM2
pm2 monit                  # Monitor CPU/Memory
```

## 🎯 Key Features to Try

1. **Register & Login** - Secure authentication
2. **Plan Trip** - AI generates detailed itinerary
3. **View Dashboard** - See all your trips
4. **Share Trip** - Generate public link
5. **Delete Trip** - Remove unwanted trips

## 💡 Tips

- **First trip takes 10-30 seconds** to generate (AI processing)
- **Use realistic destinations** for better results
- **Select multiple interests** for richer itineraries
- **Budget level affects** recommendations (budget/moderate/luxury)
- **Passport country determines** visa requirements

## ⚙️ Environment Variables Explained

```env
# Required - Get from OpenAI dashboard
OPENAI_API_KEY=sk-...

# Auto-configured by setup script
DATABASE_URL=postgresql://user:pass@localhost:5432/wanderai

# Security - Change in production
JWT_SECRET=random_secure_string

# App URL - Change for production
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Environment
NODE_ENV=development
```

## 📞 Need Help?

- Check [SETUP.md](SETUP.md) for detailed troubleshooting
- Review [README.md](README.md) for complete documentation
- Contact: support@wanderai.com

---

**Happy Planning! ✈️🌍**
