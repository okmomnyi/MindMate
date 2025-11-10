# 🔧 Render Deployment Fix

## Problem

Render was failing with:
```
npm error Missing script: "build"
```

This happened because Render was trying to run `npm run build` from the root directory, but the build script was in the `web/` directory.

## ✅ Solution Applied

### 1. Added Build Script to Root package.json

Added a `build` script to the root `package.json`:
```json
"build": "cd web && npm install && npm run build"
```

This script:
- Changes to the `web/` directory
- Installs dependencies in the `web/` directory
- Runs the build command from the `web/` directory

### 2. Created render.yaml Configuration

Created `render.yaml` in the root directory with proper configuration:
```yaml
services:
  - type: web
    name: mindmate-web
    env: static
    buildCommand: cd web && npm ci && npm run build
    staticPublishPath: ./web/dist
```

## 🚀 How to Deploy on Render

### Option 1: Using render.yaml (Automatic)

1. **Push to GitHub** (if using auto-deploy):
   ```bash
   git add .
   git commit -m "Fix Render deployment"
   git push
   ```

2. **In Render Dashboard:**
   - Render will automatically detect `render.yaml`
   - Set all environment variables (see below)
   - Deploy!

### Option 2: Manual Configuration

If not using `render.yaml`, configure in Render Dashboard:

1. **Go to your service settings**

2. **Set Build Command:**
   ```
   cd web && npm install && npm run build
   ```

3. **Set Publish Directory:**
   ```
   web/dist
   ```

4. **Set Environment:**
   - Type: Static Site
   - Node Version: 18 or 22

5. **Set Environment Variables** (see below)

## 🔑 Required Environment Variables

Set these in Render Dashboard → Environment Variables:

### Required:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_OPENAI_API_KEY` = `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`
- `VITE_CRISIS_ALERT_EMAIL` = `calvinnate6@gmail.com`

### Optional (for EmailJS):
- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_EMAILJS_PUBLIC_KEY`

## ✅ Verification

After deployment, the build should:
1. ✅ Install root dependencies (if any)
2. ✅ Change to `web/` directory
3. ✅ Install web dependencies
4. ✅ Run TypeScript compilation
5. ✅ Build with Vite
6. ✅ Output to `web/dist/`
7. ✅ Render serves from `web/dist/`

## 🔍 Troubleshooting

If build still fails:

1. **Check Render logs** for specific errors
2. **Verify build command** is: `cd web && npm install && npm run build`
3. **Verify publish directory** is: `web/dist`
4. **Check Node version** (should be 18 or 22)
5. **Verify all environment variables** are set
6. **Check for TypeScript errors** in logs

## 📝 Notes

- The root `package.json` now has a `build` script
- The `web/` directory contains the actual web application
- The build output is in `web/dist/`
- Render will serve static files from `web/dist/`

