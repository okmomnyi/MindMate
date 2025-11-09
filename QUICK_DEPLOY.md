# 🚀 Quick Deployment Guide - MindMate Web App

## ✅ Pre-Deployment Status

**ALL BUGS FIXED** ✅  
**PRODUCTION READY** ✅  
**BUILD PASSING** ✅  
**TYPE CHECK PASSING** ✅  

---

## 📦 What You Need Before Deploying

### 1. Firebase Project Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Enable **Authentication** → Email/Password
4. Enable **Firestore Database**
5. Get your Firebase config from Project Settings

### 2. OpenRouter API Key
1. Go to [OpenRouter](https://openrouter.ai/)
2. Create an account (free tier available)
3. Generate an API key
4. Copy the key (starts with `sk-or-v1-`)

### 3. EmailJS Setup (Optional - for crisis alerts)
1. Go to [EmailJS](https://www.emailjs.com/)
2. Create account and service
3. Create email template for crisis alerts
4. Get Service ID, Template ID, and Public Key

---

## 🔧 Environment Variables Setup

Create a `.env` file in the `web` directory with these variables:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# OpenRouter API (required for AI)
VITE_OPENAI_API_KEY=sk-or-v1-your_openrouter_key

# Crisis Alert Email (required)
VITE_CRISIS_ALERT_EMAIL=your_monitored_email@example.com

# EmailJS (optional but recommended)
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

---

## 🚀 Deployment Options

### Option 1: Render.com (Recommended)

1. **Push to GitHub** (if not already)
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Create New Web Service on Render**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click "New +" → "Web Service"
   - Connect your GitHub repo
   - Select the `web` directory as root directory

3. **Configure Build Settings**
   - **Name**: mindmate-web
   - **Environment**: Node
   - **Region**: Choose closest to you
   - **Branch**: main
   - **Root Directory**: web
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Node Version**: 18 or higher

4. **Add Environment Variables**
   - Click "Environment" tab
   - Add all variables from your `.env` file
   - **Important**: Add `NODE_ENV=production`

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Your app will be live at `https://your-app.onrender.com`

### Option 2: Vercel (Fast & Easy)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd web
   vercel --prod
   ```

3. **Add Environment Variables**
   - Go to Vercel Dashboard
   - Select your project
   - Settings → Environment Variables
   - Add all variables from `.env`

### Option 3: Netlify

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Build**
   ```bash
   cd web
   npm run build
   ```

3. **Deploy**
   ```bash
   netlify deploy --prod --dir=dist
   ```

4. **Configure Environment Variables**
   - Go to Netlify Dashboard
   - Site Settings → Environment Variables
   - Add all variables from `.env`

---

## 🔒 Firebase Security Rules

**IMPORTANT**: Update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Messages collection
    match /messages/{messageId} {
      allow read, write: if request.auth != null && 
        request.resource.data.userId == request.auth.uid;
    }
    
    // Mood entries
    match /moodEntries/{entryId} {
      allow read, write: if request.auth != null && 
        request.resource.data.userId == request.auth.uid;
    }
    
    // Crisis alerts (write only, admin read)
    match /crisisAlerts/{alertId} {
      allow write: if request.auth != null;
      allow read: if false; // Only admins should read these
    }
  }
}
```

To update rules:
1. Go to Firebase Console → Firestore Database
2. Click "Rules" tab
3. Paste the rules above
4. Click "Publish"

---

## ✅ Post-Deployment Checklist

After deployment, verify these features work:

### Authentication
- [ ] User can sign up with email/password
- [ ] User receives proper validation errors for invalid inputs
- [ ] User can log in with credentials
- [ ] User can reset password
- [ ] User can log out

### Chat Features
- [ ] User can send messages
- [ ] AI responds correctly (check OpenRouter API key)
- [ ] Messages are saved to database
- [ ] Message history persists after refresh
- [ ] Crisis detection works (test with safe phrases first)

### Settings
- [ ] User can change chatbot name
- [ ] User can change chatbot personality
- [ ] Settings are saved and persist
- [ ] Dark mode toggle works

### Mood Tracking
- [ ] User can select mood
- [ ] Mood is saved to database
- [ ] AI responds based on mood

### Security
- [ ] HTTPS is enabled (should be automatic)
- [ ] Security headers are present (check Network tab)
- [ ] XSS protection is working
- [ ] Input validation is working

---

## 🐛 Troubleshooting

### Build Fails
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Environment Variables Not Working
- Make sure they start with `VITE_`
- Restart dev server after changing `.env`
- In production, add them to hosting platform dashboard

### Firebase Connection Issues
- Check Firebase config is correct
- Verify Firebase project has Authentication and Firestore enabled
- Add deployment domain to Firebase authorized domains

### AI Not Responding
- Verify OpenRouter API key is correct
- Check API key format: should start with `sk-or-v1-`
- Check browser console for errors
- Verify you have API credits (check OpenRouter dashboard)

### Crisis Alerts Not Sending
- Check EmailJS configuration
- Verify crisis alert email is set
- Check browser console for errors
- Alerts are also saved to Firestore as backup

---

## 📊 Monitoring

### What to Monitor After Deployment

1. **Error Logs**: Check your hosting platform's logs
2. **Firebase Usage**: Monitor Firestore reads/writes
3. **API Usage**: Check OpenRouter usage
4. **Crisis Alerts**: Monitor crisis alerts collection in Firestore

---

## 🎉 Success!

Your app should now be live and ready to use!

**What was fixed:**
- ✅ Critical package.json syntax error
- ✅ Security vulnerabilities
- ✅ TypeScript compliance
- ✅ Missing input validation
- ✅ Missing error boundaries
- ✅ Missing security headers
- ✅ Build optimization

**Production features added:**
- ✅ Comprehensive input validation
- ✅ XSS protection
- ✅ Error boundaries
- ✅ Security headers
- ✅ Optimized builds
- ✅ Better error messages

---

## 📞 Support

If you encounter any issues:

1. Check browser console for errors
2. Check hosting platform logs
3. Verify all environment variables are set
4. Ensure Firebase security rules are updated
5. Check Firebase and OpenRouter dashboards for usage/errors

---

**Version**: 1.0.0  
**Last Updated**: November 9, 2025  
**Status**: PRODUCTION READY ✅

