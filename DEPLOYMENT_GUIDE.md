# WanderAI - Cloudflare Pages Deployment Guide

## 🎯 Complete Step-by-Step Instructions

### PHASE 1: Push to GitHub

#### Step 1: Create GitHub Repository
1. Go to: https://github.com/new
2. Repository name: `wanderai`
3. Description: "WanderAI - AI-Powered Travel Planner"
4. Choose Public or Private
5. **DO NOT check** "Initialize with README"
6. Click "Create repository"

#### Step 2: Copy Your Repository URL
After creating, you'll see a URL like:
```
https://github.com/YOUR_USERNAME/wanderai.git
```
**Copy this URL** - you'll need it!

#### Step 3: Push Code to GitHub

Open your terminal and run these commands:

```bash
cd /home/user/webapp

# Set your GitHub username and email
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/wanderai.git

# Push your code
git push -u origin main
```

**Note:** You'll be asked for:
- Username: Your GitHub username
- Password: Use a **Personal Access Token** (not your GitHub password)

#### Step 4: Create GitHub Personal Access Token

If you don't have a token:
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name: `WanderAI Deployment`
4. Select scope: ✅ `repo` (full control of private repositories)
5. Click "Generate token"
6. **COPY THE TOKEN** - you won't see it again!
7. Use this token as your password when pushing

---

### PHASE 2: Deploy to Cloudflare Pages

#### Step 1: Create Cloudflare Account
1. Go to: https://dash.cloudflare.com/sign-up
2. Sign up for free (no credit card required)
3. Verify your email

#### Step 2: Connect GitHub to Cloudflare
1. Go to: https://dash.cloudflare.com/
2. Click "Workers & Pages" in the left sidebar
3. Click "Create application"
4. Choose "Pages" tab
5. Click "Connect to Git"
6. Click "Connect GitHub"
7. Authorize Cloudflare to access your GitHub
8. Select your `wanderai` repository

#### Step 3: Configure Build Settings
Cloudflare will auto-detect Next.js, but verify these settings:

- **Framework preset:** Next.js
- **Build command:** `npm run build`
- **Build output directory:** `.next`
- **Root directory:** `/` (leave as default)
- **Environment variables:** Click "Add variable"
  - Variable name: `OPENAI_API_KEY`
  - Value: `your-openai-api-key-here`
  - Click "Add variable"

#### Step 4: Deploy
1. Click "Save and Deploy"
2. Wait 2-5 minutes for build to complete
3. You'll get a URL like: `https://wanderai-abc.pages.dev`

**🎉 Your app is now live!**

---

### PHASE 3: Add Your Custom Domain

#### Step 1: Add Domain in Cloudflare Pages
1. Go to your project in Cloudflare Pages
2. Click "Custom domains" tab
3. Click "Set up a custom domain"
4. Enter your domain: `yourdomain.com` or `wanderai.yourdomain.com`
5. Click "Continue"

#### Step 2: Configure DNS

**Option A: If your domain is already on Cloudflare**
- DNS records will be added automatically ✅
- SSL certificate will be issued automatically ✅

**Option B: If your domain is elsewhere (Namecheap, GoDaddy, etc.)**

Cloudflare will show you DNS records to add:

For root domain (`yourdomain.com`):
```
Type: CNAME
Name: @
Content: wanderai-abc.pages.dev
Proxy: Yes (orange cloud)
```

For subdomain (`wanderai.yourdomain.com`):
```
Type: CNAME
Name: wanderai
Content: wanderai-abc.pages.dev
```

#### Step 3: Add DNS Records at Your Domain Registrar
1. Log in to your domain registrar (Namecheap, GoDaddy, etc.)
2. Go to DNS management for your domain
3. Add the CNAME record shown by Cloudflare
4. Wait 5-30 minutes for DNS propagation

#### Step 4: Verify SSL Certificate
1. After DNS propagates, Cloudflare auto-issues SSL certificate
2. Your site will be live at: `https://yourdomain.com`
3. HTTPS is automatic and free! 🔒

---

### PHASE 4: Update Environment Variables (Important!)

Your app needs these environment variables in Cloudflare:

1. Go to Cloudflare Pages project
2. Click "Settings" → "Environment variables"
3. Add these variables:

**Required:**
- `OPENAI_API_KEY` - Your OpenAI API key

**Optional (if using database):**
- Any other API keys your app needs

4. Click "Save"
5. Redeploy: Go to "Deployments" → Click "..." → "Retry deployment"

---

## 🎉 YOU'RE DONE!

Your WanderAI app is now:
- ✅ Live on your custom domain
- ✅ Using HTTPS/SSL automatically
- ✅ Hosted on global CDN (fast worldwide)
- ✅ Auto-deploys when you push to GitHub
- ✅ 100% FREE hosting!

---

## 🔄 Future Updates

To update your live site:

```bash
cd /home/user/webapp

# Make your changes
# ... edit files ...

# Commit changes
git add .
git commit -m "Description of changes"

# Push to GitHub
git push origin main
```

Cloudflare Pages will automatically detect the push and redeploy! ⚡

---

## 🐛 Troubleshooting

### Build fails on Cloudflare?
- Check build logs in Cloudflare Pages dashboard
- Verify all environment variables are set
- Make sure `package.json` has correct scripts

### Domain not working?
- Wait 30-60 minutes for DNS propagation
- Use https://dnschecker.org to verify DNS changes
- Check CNAME record points to `.pages.dev` domain

### App loads but API errors?
- Verify `OPENAI_API_KEY` is set in Cloudflare
- Check environment variables in Settings
- Redeploy after adding variables

---

## 📞 Need Help?

If you encounter any issues:
1. Check Cloudflare Pages build logs
2. Verify all steps were followed correctly
3. Make sure environment variables are set
4. Try redeploying the project

---

**Deployment Guide Created:** December 7, 2025
**WanderAI Version:** Production v1.0
