# 🚀 MindMate Deployment Guide

This guide covers deploying MindMate to production environments for both the web and mobile applications.

## 📋 Prerequisites

- Node.js 18+ installed
- All environment variables configured
- Firebase project set up with Authentication and Firestore
- OpenAI API key with sufficient credits

## 🌐 Web Application Deployment

The web app is built with Vite and can be deployed to multiple platforms.

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Navigate to web directory**:
   ```bash
   cd web
   ```

3. **Set environment variables in Vercel Dashboard**:
   - Go to your project settings in Vercel
   - Navigate to Environment Variables
   - Add all variables from `env.example`:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`
     - `VITE_OPENAI_API_KEY`

4. **Deploy**:
   ```bash
   npm run deploy:vercel
   ```

   Or connect your GitHub repository to Vercel for automatic deployments.

### Option 2: Netlify

1. **Install Netlify CLI**:
   ```bash
   npm i -g netlify-cli
   ```

2. **Navigate to web directory**:
   ```bash
   cd web
   ```

3. **Set environment variables**:
   ```bash
   netlify env:set VITE_FIREBASE_API_KEY "your_key"
   netlify env:set VITE_OPENAI_API_KEY "your_key"
   # Repeat for all environment variables
   ```

4. **Deploy**:
   ```bash
   npm run deploy:netlify
   ```

   Or use the Netlify dashboard to connect your Git repository.

### Option 3: Firebase Hosting

1. **Install Firebase CLI**:
   ```bash
   npm i -g firebase-tools
   ```

2. **Login to Firebase**:
   ```bash
   firebase login
   ```

3. **Initialize Firebase**:
   ```bash
   cd web
   firebase init hosting
   ```
   - Select existing project or create new
   - Set public directory: `dist`
   - Configure as single-page app: Yes
   - Set up automatic builds: No (we'll do it manually)

4. **Set environment variables** (use Firebase Functions or Cloud Build):
   Environment variables need to be set in your build process since Firebase Hosting serves static files.

5. **Deploy**:
   ```bash
   npm run deploy:firebase
   ```

### Option 4: Other Static Hosting

Build the app and upload the `dist` folder:

```bash
cd web
npm run build
# Upload the dist/ folder to your hosting provider
```

**Important**: Make sure to set environment variables in your build process or CI/CD pipeline.

## 📱 Mobile Application Deployment

The mobile app is built with React Native and Expo.

### Setting Up EAS (Expo Application Services)

1. **Install EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**:
   ```bash
   eas login
   ```

3. **Configure EAS**:
   ```bash
   eas build:configure
   ```

4. **Update app.json with environment variables**:
   ```json
   {
     "expo": {
       "extra": {
         "firebaseApiKey": "your_key",
         "openaiApiKey": "your_key"
         // ... other config
       }
     }
   }
   ```

### Building for Android

1. **Build APK/AAB**:
   ```bash
   npm run build:android
   ```

2. **Submit to Google Play**:
   ```bash
   npm run submit:android
   ```

   Or manually upload the generated file from the EAS dashboard.

### Building for iOS

1. **Build IPA**:
   ```bash
   npm run build:ios
   ```

2. **Submit to App Store**:
   ```bash
   npm run submit:ios
   ```

   Or use Xcode to upload to App Store Connect.

### Development Builds

For testing on physical devices:

```bash
# Android
eas build --profile development --platform android

# iOS
eas build --profile development --platform ios
```

## 🔒 Security Checklist

Before deploying to production:

- [ ] All API keys are in environment variables (not hardcoded)
- [ ] `.env` files are in `.gitignore`
- [ ] Firebase Security Rules are configured
- [ ] API rate limiting is implemented (if needed)
- [ ] CORS is properly configured
- [ ] HTTPS is enabled
- [ ] Error messages don't expose sensitive information
- [ ] User data is properly encrypted in transit

## 🧪 Pre-Deployment Testing

1. **Test Authentication**:
   - Sign up flow
   - Login flow
   - Password reset
   - Logout

2. **Test Core Features**:
   - AI chat responses
   - Mood tracking
   - Voice features
   - Settings

3. **Test Error Handling**:
   - Network errors
   - API errors
   - Invalid inputs

4. **Performance Testing**:
   - Load times
   - Bundle sizes
   - Memory usage

## 📊 Monitoring

### Firebase Analytics

Enable Firebase Analytics in your Firebase Console to track:
- User engagement
- Feature usage
- Crash reports

### Error Tracking

Consider integrating:
- Sentry for error tracking
- Firebase Crashlytics
- LogRocket for session replay

## 🔄 CI/CD Setup

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Web App

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd web && npm ci
      - run: cd web && npm run build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          VITE_OPENAI_API_KEY: ${{ secrets.VITE_OPENAI_API_KEY }}
          # ... other secrets
      - run: cd web && npm run deploy:vercel
```

## 🐛 Troubleshooting

### Build Failures

- Check Node.js version (should be 18+)
- Clear `node_modules` and reinstall
- Check environment variables are set correctly

### Runtime Errors

- Check browser console for errors
- Verify Firebase rules are correct
- Ensure API keys are valid

### Performance Issues

- Enable code splitting
- Optimize images
- Use lazy loading for routes

## 📝 Post-Deployment

1. **Verify Deployment**:
   - Test all features in production
   - Check analytics are working
   - Monitor error logs

2. **Set Up Backups**:
   - Firebase data backups
   - Code backups (Git)

3. **Documentation**:
   - Update deployment documentation
   - Document any custom configurations

## 🆘 Support

For deployment issues:
- Check the [troubleshooting section](#-troubleshooting)
- Review platform-specific documentation
- Contact the development team

---

**Last Updated**: 2024
**Version**: 1.0.0
