#!/bin/bash

# WanderAI - GitHub Deployment Helper Script
# This script helps you push your code to GitHub

echo "🚀 WanderAI - GitHub Deployment Helper"
echo "======================================"
echo ""

# Check if git is initialized
if [ ! -d .git ]; then
    echo "❌ Error: Not a git repository. Initializing..."
    git init
    git add .
    git commit -m "Initial commit: WanderAI Travel Planner"
fi

# Get GitHub username
echo "📝 Step 1: GitHub Configuration"
echo "--------------------------------"
read -p "Enter your GitHub username: " github_username
read -p "Enter your email: " github_email

# Configure git
git config --global user.name "$github_username"
git config --global user.email "$github_email"

echo "✅ Git configured!"
echo ""

# Get repository URL
echo "📦 Step 2: Repository Setup"
echo "---------------------------"
echo "Create a new repository on GitHub:"
echo "👉 https://github.com/new"
echo ""
echo "Repository name: wanderai"
echo "Description: WanderAI - AI-Powered Travel Planner"
echo "Visibility: Public or Private (your choice)"
echo "DO NOT initialize with README"
echo ""
read -p "Enter your repository URL (e.g., https://github.com/$github_username/wanderai.git): " repo_url

# Check if remote exists
if git remote | grep -q origin; then
    echo "⚠️  Remote 'origin' already exists. Removing old remote..."
    git remote remove origin
fi

# Add remote
git remote add origin "$repo_url"
echo "✅ Remote repository added!"
echo ""

# Check current branch
current_branch=$(git branch --show-current)
if [ -z "$current_branch" ]; then
    echo "Creating main branch..."
    git checkout -b main
fi

echo "🔐 Step 3: GitHub Authentication"
echo "--------------------------------"
echo "You need a Personal Access Token to push code."
echo ""
echo "To create a token:"
echo "1. Go to: https://github.com/settings/tokens"
echo "2. Click 'Generate new token (classic)'"
echo "3. Name: WanderAI Deployment"
echo "4. Select scope: ✅ repo"
echo "5. Click 'Generate token'"
echo "6. COPY the token"
echo ""
echo "When prompted for password, use your Personal Access Token (not your GitHub password)"
echo ""
read -p "Press Enter when you have your token ready..."

# Push to GitHub
echo ""
echo "📤 Step 4: Pushing Code to GitHub"
echo "---------------------------------"
echo "Pushing code to: $repo_url"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SUCCESS! Your code is now on GitHub!"
    echo ""
    echo "Next Steps:"
    echo "1. Go to: https://dash.cloudflare.com/"
    echo "2. Click 'Workers & Pages' → 'Create application'"
    echo "3. Choose 'Pages' → 'Connect to Git'"
    echo "4. Select your 'wanderai' repository"
    echo "5. Deploy!"
    echo ""
    echo "📖 Full deployment guide: /home/user/webapp/DEPLOYMENT_GUIDE.md"
else
    echo ""
    echo "❌ Push failed. Common issues:"
    echo "1. Wrong username or token"
    echo "2. Token doesn't have 'repo' permission"
    echo "3. Repository doesn't exist"
    echo ""
    echo "Try again or check: /home/user/webapp/DEPLOYMENT_GUIDE.md"
fi
