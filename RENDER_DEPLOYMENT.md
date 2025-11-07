# 🚀 Render Deployment Guide

## Issue Fixed

The deployment was failing because Render was trying to run `npm run build` from the root directory, but the build script was in the `web/` directory.

## ✅ Solution Applied

1. **Added build script to root `package.json`**:
   ```json
   "build": "cd web && npm ci && npm run build"
   ```

2. **Created `render.yaml`** configuration file for proper Render setup

## 📋 Render Configuration

### Option 1: Using render.yaml (Recommended)

The `render.yaml` file has been created with the correct configuration:

```yaml
services:
  - type: web
    name: mindmate-web
    env: static
    buildCommand: cd web && npm install && npm run build
    staticPublishPath: ./web/dist
```

### Option 2: Manual Configuration in Render Dashboard

If you're not using `render.yaml`, configure these settings in the Render dashboard:

1. **Build Command:**
   ```
   cd web && npm install && npm run build
   ```

2. **Publish Directory:**
   ```
   web/dist
   ```

3. **Environment:**
   - Type: Static Site
   - Node Version: 18 or 22

## 🔧 Environment Variables

Set these in Render Dashboard → Environment Variables:

### Required:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_OPENAI_API_KEY` (or `VITE_OPENROUTER_API_KEY`)
- `VITE_CRISIS_ALERT_EMAIL` (defaults to `calvinnate6@gmail.com`)

### Optional:
- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_EMAILJS_PUBLIC_KEY`
- `VITE_CRISIS_API_ENDPOINT`

## 🚀 Deployment Steps

1. **Push changes to GitHub** (if using auto-deploy)
   ```bash
   git add .
   git commit -m "Fix Render deployment - add build script"
   git push
   ```

2. **In Render Dashboard:**
   - Go to your service
   - Update Build Command: `cd web && npm install && npm run build`
   - Update Publish Directory: `web/dist`
   - Set all environment variables
   - Click "Save Changes"
   - Click "Manual Deploy" → "Deploy latest commit"

3. **Or use render.yaml:**
   - Render will automatically detect `render.yaml` in the root
   - Configure environment variables in the dashboard
   - Deploy!

## ✅ Verification

After deployment, verify:
- ✅ Build completes successfully
- ✅ Site loads correctly
- ✅ Authentication works
- ✅ Chat functionality works
- ✅ AI responses work
- ✅ Crisis alerts work (silently)

## 🔍 Troubleshooting

If build still fails:

1. **Check Node version**: Render should use Node 18 or 22
2. **Check build command**: Should be `cd web && npm install && npm run build`
3. **Check publish directory**: Should be `web/dist`
4. **Check environment variables**: All required variables must be set
5. **Check logs**: Look at Render build logs for specific errors

## 📝 Notes

- The root `package.json` now has a `build` script that builds the web app
- The `web/` directory contains the actual web application
- The build output is in `web/dist/`
- Render will serve the static files from `web/dist/`

