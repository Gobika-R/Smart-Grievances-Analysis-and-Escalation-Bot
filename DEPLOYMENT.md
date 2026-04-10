# Deployment Guide - SMART Grievance System

This guide covers multiple deployment options for your React + Vite application.

---

## Prerequisites

Before deploying, ensure:
1. Project builds successfully: `pnpm build` (creates `dist/` folder)
2. All environment variables are documented
3. Firebase project is set up with Firestore and Authentication enabled
4. You have a Gemini API key

---

## Option 1: Vercel (Recommended - Easiest)

Vercel is perfect for React/Vite apps with automatic deployments.

### Steps:

1. **Push your code to GitHub**
```powershell
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/smart-grievance.git
git push -u origin main
```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel auto-detects Vite settings
   - Click "Deploy"

3. **Add Environment Variables**
   - In Vercel dashboard → Settings → Environment Variables
   - Add each variable:
     ```
     VITE_FIREBASE_API_KEY=your_key
     VITE_FIREBASE_AUTH_DOMAIN=your_domain
     VITE_FIREBASE_PROJECT_ID=your_project_id
     VITE_FIREBASE_STORAGE_BUCKET=your_bucket
     VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
     VITE_FIREBASE_APP_ID=your_app_id
     VITE_GEMINI_API_KEY=your_gemini_key
     ```
   - Redeploy to apply changes

4. **Automatic Updates**
   - Every `git push` to `main` triggers automatic redeployment
   - Preview deployments for pull requests

**Your app will be live at**: `https://your-project.vercel.app`

---

## Option 2: Netlify

Similar to Vercel, great for static sites.

### Steps:

1. **Build the project**
```powershell
pnpm build
```

2. **Deploy via Netlify CLI**
```powershell
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist
```

3. **Or use Netlify Dashboard**
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop your `dist/` folder
   - Or connect GitHub repo for auto-deploy

4. **Environment Variables**
   - Site settings → Environment variables
   - Add all `VITE_*` variables
   - Trigger redeploy

**Your app will be live at**: `https://your-project.netlify.app`

---

## Option 3: Firebase Hosting

Since you're already using Firebase, this keeps everything in one place.

### Steps:

1. **Install Firebase CLI**
```powershell
npm install -g firebase-tools
```

2. **Login to Firebase**
```powershell
firebase login
```

3. **Initialize Firebase Hosting**
```powershell
firebase init hosting
```
   - Select your existing Firebase project
   - Set public directory to: `dist`
   - Configure as single-page app: `Yes`
   - Don't overwrite `dist/index.html`: `No`

4. **Build the project**
```powershell
pnpm build
```

5. **Deploy**
```powershell
firebase deploy --only hosting
```

6. **Environment Variables**
   - For Firebase Hosting, environment variables are baked into the build
   - Create `.env.production` file:
     ```
     VITE_FIREBASE_API_KEY=your_key
     VITE_FIREBASE_AUTH_DOMAIN=your_domain
     VITE_FIREBASE_PROJECT_ID=your_project_id
     VITE_FIREBASE_STORAGE_BUCKET=your_bucket
     VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
     VITE_FIREBASE_APP_ID=your_app_id
     VITE_GEMINI_API_KEY=your_gemini_key
     ```
   - Rebuild: `pnpm build`
   - Redeploy: `firebase deploy --only hosting`

**Your app will be live at**: `https://your-project.web.app`

---

## Option 4: GitHub Pages

Free hosting for GitHub repositories.

### Steps:

1. **Install gh-pages package**
```powershell
pnpm add -D gh-pages
```

2. **Update `vite.config.ts`**
Add base path for GitHub Pages:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/smart-grievance/' // Replace with your repo name
})
```

3. **Add deploy script to `package.json`**
```json
{
  "scripts": {
    "predeploy": "pnpm build",
    "deploy": "gh-pages -d dist"
  }
}
```

4. **Deploy**
```powershell
pnpm deploy
```

5. **Enable GitHub Pages**
   - Go to repo Settings → Pages
   - Source: Deploy from branch `gh-pages`
   - Save

6. **Environment Variables**
   - GitHub Pages can't use server-side env vars
   - Option A: Use GitHub Secrets + Actions (see below)
   - Option B: Create `.env.production` locally before building (less secure)

**Your app will be live at**: `https://your-username.github.io/smart-grievance/`

---

## Option 5: Railway

Good for projects needing backend capabilities.

### Steps:

1. **Push to GitHub** (if not already)

2. **Deploy on Railway**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Railway auto-detects Vite

3. **Add Environment Variables**
   - Variables tab → Add all `VITE_*` variables

4. **Deploy**
   - Railway automatically builds and deploys
   - Uses `pnpm build` and serves from `dist/`

**Your app will be live at**: `https://your-project.railway.app`

---

## Environment Variables Setup (Critical!)

All deployment platforms need these variables:

```bash
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_GEMINI_API_KEY=AIza...
```

### Where to find these values:

**Firebase values:**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Settings (gear icon) → Project settings
4. Scroll to "Your apps" section
5. Click the web app (`</>` icon)
6. Copy the config values

**Gemini API Key:**
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create or copy your API key

---

## Firebase Security Rules

Before deploying, update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    // Complaints collection
    match /complaints/{complaintId} {
      // Students can read their own complaints
      allow read: if request.auth != null && 
        (resource.data.studentId == request.auth.uid || 
         resource.data.assignedStaffId == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['ADMIN', 'HOD', 'COORDINATOR', 'STAFF']);
      
      // Students can create complaints
      allow create: if request.auth != null && 
        request.resource.data.studentId == request.auth.uid;
      
      // Staff can update complaints
      allow update: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['ADMIN', 'HOD', 'COORDINATOR', 'STAFF'];
    }
  }
}
```

Apply rules in Firebase Console → Firestore Database → Rules

---

## Custom Domain (Optional)

### For Vercel/Netlify:
1. Buy a domain (Namecheap, GoDaddy, Google Domains)
2. In platform dashboard → Domains → Add custom domain
3. Follow DNS configuration instructions
4. Wait for DNS propagation (5-48 hours)

### For Firebase Hosting:
```powershell
firebase hosting:channel:deploy production --domain your-domain.com
```

---

## Deployment Checklist

Before deploying:
- [ ] Run `pnpm build` successfully
- [ ] Test production build locally: `pnpm preview`
- [ ] Run `pnpm lint` and fix errors
- [ ] Run `pnpm typecheck` and fix TypeScript issues
- [ ] Verify all environment variables are documented
- [ ] Update Firebase security rules
- [ ] Enable Email/Password auth in Firebase Console
- [ ] Test login/signup flow
- [ ] Test complaint filing and status updates
- [ ] Check responsive design on mobile
- [ ] Set up error monitoring (optional: Sentry)

---

## Continuous Deployment with GitHub Actions (Advanced)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install pnpm
        uses: pnpm/action-setup@v2
        with:
          version: 10
          
      - name: Install dependencies
        run: pnpm install
        
      - name: Build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.VITE_FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
          VITE_GEMINI_API_KEY: ${{ secrets.VITE_GEMINI_API_KEY }}
        run: pnpm build
        
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: your-project-id
```

Add secrets in GitHub repo → Settings → Secrets and variables → Actions

---

## Troubleshooting Common Issues

### Build fails with "Cannot find module"
```powershell
# Clear cache and reinstall
rm -r node_modules
pnpm install
pnpm build
```

### Environment variables not working
- Ensure they start with `VITE_`
- Restart dev server after adding new variables
- For production, redeploy after adding env vars

### Firebase "Permission denied" errors
- Check Firestore security rules
- Ensure user is authenticated
- Verify user role has correct permissions

### Blank page after deployment
- Check browser console for errors
- Verify `base` path in `vite.config.ts` matches deployment URL
- Ensure all environment variables are set

### CORS errors with Gemini API
- Gemini API should work from browser (no CORS issues)
- If problems persist, verify API key is valid
- Check API quota limits in Google Cloud Console

---

## Recommended: Vercel

For this project, **Vercel is the best choice** because:
- ✅ Free tier is generous
- ✅ Automatic deployments from GitHub
- ✅ Built-in CI/CD
- ✅ Easy environment variable management
- ✅ Excellent performance and CDN
- ✅ Perfect for React + Vite
- ✅ Preview deployments for each PR
- ✅ Zero configuration needed

---

## Cost Comparison

| Platform | Free Tier | Custom Domain | CI/CD |
|----------|-----------|---------------|-------|
| Vercel | ✅ Unlimited | ✅ Free | ✅ Included |
| Netlify | ✅ 100GB bandwidth | ✅ Free | ✅ Included |
| Firebase Hosting | ✅ 10GB storage | ✅ Free | ⚠️ Manual setup |
| GitHub Pages | ✅ Unlimited | ✅ Free | ⚠️ Manual setup |
| Railway | ⚠️ $5/month trial | ✅ Free | ✅ Included |

---

## Next Steps After Deployment

1. Share the live URL with users
2. Monitor Firebase usage in console
3. Check Gemini API quota usage
4. Set up analytics (Google Analytics, Mixpanel)
5. Set up error tracking (Sentry)
6. Create user documentation
7. Gather feedback and iterate

---

## Quick Deploy Commands Summary

**Vercel:**
```powershell
npx vercel
```

**Netlify:**
```powershell
netlify deploy --prod --dir=dist
```

**Firebase:**
```powershell
pnpm build
firebase deploy --only hosting
```

**GitHub Pages:**
```powershell
pnpm deploy
```

Choose your platform and follow the detailed steps above!
