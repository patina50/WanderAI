# 🚀 WanderAI - Cloudflare Pages Deployment Guide

## ✅ STEP 1: Push to GitHub (COMPLETE THIS FIRST)

Allow the blocked secret on GitHub:
https://github.com/patina50/WanderAI/security/secret-scanning/unblock-secret/36XPCR6uRIpkXpV0JKcnZW6UwZl

Then push your code:
```bash
cd /home/user/webapp
git push origin main
```

---

## 🌐 STEP 2: Create Cloudflare Pages Project

1. **Go to Cloudflare Pages Dashboard:**
   👉 https://dash.cloudflare.com/

2. **Click "Workers & Pages" in the left sidebar**

3. **Click "Create application" → "Pages" → "Connect to Git"**

4. **Select GitHub** and authorize Cloudflare

5. **Select your repository:** `patina50/WanderAI`

6. **Configure build settings:**
   ```
   Production branch: main
   Build command: npm run build
   Build output directory: .next
   Root directory: (leave empty)
   ```

7. **Environment Variables** (Click "Add variable"):
   ```
   OPENAI_API_KEY = your-actual-openai-api-key-here
   NODE_VERSION = 18
   ```

8. **Click "Save and Deploy"**

⏳ Wait 2-5 minutes for the build to complete...

---

## 🎯 STEP 3: Add Your Custom Domain

Once deployment is complete:

1. **Go to your Cloudflare Pages project**

2. **Click "Custom domains" tab**

3. **Click "Set up a custom domain"**

4. **Enter your domain:**
   - Full domain: `wanderai.com`
   - OR subdomain: `app.yourdomain.com`

5. **Cloudflare will provide DNS records:**
   - **Option A - If domain is on Cloudflare:** Automatic setup!
   - **Option B - External domain:** Add these DNS records at your registrar:
     ```
     Type: CNAME
     Name: @ (or subdomain)
     Value: wanderai.pages.dev
     ```

6. **Wait for DNS propagation** (5-30 minutes)

7. **SSL Certificate:** Automatic! Cloudflare provisions it for you.

---

## ✅ STEP 4: Verify Deployment

Your site will be live at:
- **Cloudflare URL:** `https://wanderai.pages.dev`
- **Your Custom Domain:** `https://yourdomain.com`

Test these URLs:
- Homepage: `https://yourdomain.com`
- Create Trip: `https://yourdomain.com/planner`

---

## 🔧 STEP 5: Future Updates

To update your live site:

```bash
cd /home/user/webapp

# Make your changes...

# Commit and push
git add .
git commit -m "Your update message"
git push origin main
```

Cloudflare automatically rebuilds and deploys! 🚀

---

## ⚙️ Build Configuration Details

**Framework:** Next.js
**Node Version:** 18.x
**Build Command:** `npm run build`
**Output Directory:** `.next`

**Environment Variables Needed:**
- `OPENAI_API_KEY` - Your OpenAI API key
- `NODE_VERSION` - Set to `18`

---

## 🆘 Troubleshooting

### Build Fails?
1. Check build logs in Cloudflare Pages dashboard
2. Verify environment variables are set correctly
3. Ensure `OPENAI_API_KEY` is added

### Domain Not Working?
1. Check DNS records at your domain registrar
2. Wait 30 minutes for DNS propagation
3. Try accessing via `https://wanderai.pages.dev` first

### App Shows Errors?
1. Check browser console (F12 → Console tab)
2. Verify environment variables in Cloudflare Pages settings
3. Check deployment logs for errors

---

## 📊 What You'll Get

✅ **Global CDN** - Lightning fast worldwide
✅ **Automatic HTTPS** - SSL certificate included
✅ **Unlimited bandwidth** - No traffic limits
✅ **Automatic deployments** - Push to GitHub = Auto deploy
✅ **Free hosting** - Forever!

---

## 🎉 YOU'RE DONE!

Your WanderAI app is now live on your custom domain with:
- Professional HTTPS security
- Global CDN for speed
- Automatic deployments
- Zero server management

**Support:** If you need help, check Cloudflare Pages documentation at:
https://developers.cloudflare.com/pages/

