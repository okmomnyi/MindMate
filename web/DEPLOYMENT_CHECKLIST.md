# 🚀 MindMate Web App - Deployment Checklist

## ✅ Pre-Deployment Verification

### 1. Environment Variables
- [x] `VITE_FIREBASE_API_KEY` - Firebase API Key
- [x] `VITE_FIREBASE_AUTH_DOMAIN` - Firebase Auth Domain
- [x] `VITE_FIREBASE_PROJECT_ID` - Firebase Project ID
- [x] `VITE_FIREBASE_STORAGE_BUCKET` - Firebase Storage Bucket
- [x] `VITE_FIREBASE_MESSAGING_SENDER_ID` - Firebase Messaging Sender ID
- [x] `VITE_FIREBASE_APP_ID` - Firebase App ID
- [x] `VITE_OPENAI_API_KEY` or `VITE_MOONSHOT_API_KEY` - Moonshot K2 API Key (via OpenRouter)
- [x] `VITE_CRISIS_ALERT_EMAIL` - Crisis alert recipient (calvinnate6@gmail.com)
- [ ] `VITE_EMAILJS_SERVICE_ID` - EmailJS Service ID (optional, for email alerts)
- [ ] `VITE_EMAILJS_TEMPLATE_ID` - EmailJS Template ID (optional)
- [ ] `VITE_EMAILJS_PUBLIC_KEY` - EmailJS Public Key (optional)
- [ ] `VITE_CRISIS_API_ENDPOINT` - Backend API endpoint for crisis alerts (optional)

### 2. AI Service Configuration
- [x] Moonshot K2 API integrated via OpenRouter
- [x] HTTP-Referer header uses dynamic origin (works in production)
- [x] API key validation on startup
- [x] Error handling for API failures
- [x] Streaming responses working

### 3. Crisis Alert System
- [x] Crisis keyword detection active
- [x] Extreme crisis detection active
- [x] Silent email alert system (user NOT notified)
- [x] EmailJS integration (primary method)
- [x] API fallback (if backend endpoint configured)
- [x] No user-facing alerts about email sending
- ⚠️ **IMPORTANT**: Configure EmailJS or backend API for production crisis alerts

### 4. Firebase Configuration
- [x] All Firebase environment variables required
- [x] Validation on startup
- [x] Firestore database initialized
- [x] Authentication initialized
- [ ] Firestore security rules configured
- [ ] Firebase hosting configured (if using)

### 5. Production Build
- [x] TypeScript compilation successful
- [x] Vite production build configured
- [x] Console logs removed in production (`drop_console: true`)
- [x] Code minification enabled
- [x] Code splitting configured
- [x] Source maps disabled for production

### 6. Deployment Configurations
- [x] `vercel.json` configured for Vercel
- [x] `netlify.toml` configured for Netlify
- [x] SPA routing configured (redirects to index.html)
- [x] Asset caching configured

## 🚀 Deployment Steps

### Option 1: Deploy to Vercel

1. **Install Vercel CLI** (if not installed):
   ```bash
   npm i -g vercel
   ```

2. **Set Environment Variables in Vercel Dashboard**:
   - Go to your project settings → Environment Variables
   - Add all `VITE_*` variables from your `.env` file
   - Make sure to set them for Production, Preview, and Development

3. **Deploy**:
   ```bash
   cd web
   npm run build
   vercel --prod
   ```

   Or use the Vercel dashboard:
   - Connect your GitHub repository
   - Vercel will auto-detect Vite
   - Set environment variables in the dashboard
   - Deploy!

### Option 2: Deploy to Netlify

1. **Install Netlify CLI** (if not installed):
   ```bash
   npm i -g netlify-cli
   ```

2. **Set Environment Variables in Netlify Dashboard**:
   - Go to Site settings → Environment variables
   - Add all `VITE_*` variables

3. **Deploy**:
   ```bash
   cd web
   npm run build
   netlify deploy --prod
   ```

   Or use the Netlify dashboard:
   - Connect your GitHub repository
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Set environment variables in the dashboard

### Option 3: Deploy to Firebase Hosting

1. **Install Firebase CLI**:
   ```bash
   npm i -g firebase-tools
   ```

2. **Login and Initialize**:
   ```bash
   firebase login
   firebase init hosting
   ```

3. **Set Environment Variables** (use Firebase Functions or hosting config):
   - Note: Firebase Hosting is static, so you'll need to use Firebase Functions for environment variables
   - Or use Firebase Remote Config for public variables

4. **Deploy**:
   ```bash
   cd web
   npm run deploy:firebase
   ```

## 🔒 Security Checklist

- [x] No API keys in source code
- [x] All sensitive data in environment variables
- [x] Firebase security rules needed (configure in Firebase Console)
- [ ] CORS configured correctly
- [ ] Rate limiting considered (if needed)
- [ ] HTTPS enforced (handled by hosting platform)

## 📝 Post-Deployment Testing

### Critical Features to Test:

1. **Authentication**:
   - [ ] User can sign up
   - [ ] User can log in
   - [ ] User can reset password
   - [ ] Protected routes work correctly

2. **Chat Functionality**:
   - [ ] User can send messages
   - [ ] AI responds correctly
   - [ ] Streaming responses work
   - [ ] Messages save to Firestore
   - [ ] Conversation history loads

3. **Crisis Alert System** (TEST CAREFULLY):
   - [ ] Crisis keywords trigger detection
   - [ ] Email alert sent silently (check email inbox)
   - [ ] User receives supportive response
   - [ ] User is NOT notified about email being sent
   - ⚠️ **Test with a non-critical message first!**

4. **Production Build**:
   - [ ] No console errors
   - [ ] No console.log statements visible
   - [ ] Assets load correctly
   - [ ] Routing works (no 404s on refresh)

## ⚠️ Important Notes

### Crisis Alert System
- The crisis alert system sends emails **silently** - users should never know their chat was sent to support
- EmailJS is the primary method (requires configuration)
- If EmailJS is not configured, alerts will be logged to console (for debugging)
- **For production, you MUST configure EmailJS or a backend API endpoint**
- The alert email goes to: `calvinnate6@gmail.com`

### API Configuration
- Moonshot K2 API is accessed via OpenRouter
- HTTP-Referer header automatically uses the deployed domain
- API key format: `sk-or-v1-...` (OpenRouter format)

### Environment Variables
- All `VITE_*` variables must be set in your hosting platform
- Never commit `.env` file to version control
- Use `.env.example` as a template

## 🐛 Troubleshooting

### Build Fails
- Check all environment variables are set
- Verify TypeScript compilation: `npm run type-check`
- Check for linting errors: `npm run lint`

### API Not Responding
- Verify API key is correct
- Check HTTP-Referer header (should be your deployed domain)
- Check browser console for errors
- Verify OpenRouter account has credits

### Crisis Alerts Not Sending
- Check EmailJS configuration (if using)
- Check backend API endpoint (if configured)
- Check browser console for errors
- Verify `VITE_CRISIS_ALERT_EMAIL` is set

### Firebase Errors
- Verify all Firebase environment variables are set
- Check Firebase Console for project status
- Verify Firestore security rules
- Check Firebase quotas/limits

## 📞 Support

For deployment issues:
1. Check this checklist
2. Review error logs in hosting platform
3. Check browser console for client-side errors
4. Verify all environment variables are set correctly

---

**Last Updated**: 2025-01-04
**Version**: 1.0.0

