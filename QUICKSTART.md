# 🚀 Quick Start Guide

Get MindMate up and running in minutes!

## Prerequisites

- Node.js 18+ and npm
- Firebase account (free tier is fine)
- OpenAI API key

## Web Application Setup (5 minutes)

### 1. Install Dependencies

```bash
cd web
npm install
```

### 2. Configure Environment Variables

```bash
# Copy the example file
cp env.example .env

# Edit .env with your credentials
# You'll need:
# - Firebase config (from Firebase Console)
# - OpenAI API key (from OpenAI Platform)
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## Mobile Application Setup (10 minutes)

### 1. Install Dependencies

```bash
# From project root
npm install

# Install Expo CLI globally
npm install -g @expo/cli
```

### 2. Configure Firebase

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password)
3. Enable Firestore Database
4. Copy your Firebase config to `app.json` under `expo.extra`

### 3. Configure OpenAI

Add your OpenAI API key to `app.json` under `expo.extra.openaiApiKey`

### 4. Run the App

```bash
# Start Expo development server
npm start

# Or run on specific platform
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # Web browser
```

## Firebase Setup (One-time)

### 1. Enable Authentication

1. Go to Firebase Console > Authentication > Sign-in method
2. Enable "Email/Password"
3. (Optional) Enable "Apple" for iOS

### 2. Create Firestore Database

1. Go to Firebase Console > Firestore Database
2. Create database in production mode
3. Add security rules from `README.md`

### 3. Get Firebase Config

1. Go to Firebase Console > Project Settings > General
2. Scroll to "Your apps"
3. Copy the config values to your `.env` (web) or `app.json` (mobile)

## OpenAI Setup (One-time)

1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Create an account
3. Go to API Keys section
4. Create a new API key
5. Add credits to your account ($5 minimum recommended)

## First Run Checklist

- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Firebase project created
- [ ] Firebase Authentication enabled
- [ ] Firestore database created
- [ ] Firestore security rules added
- [ ] OpenAI API key configured
- [ ] Development server running

## Common Issues

### "Missing environment variables" error

Make sure you've:
1. Created `.env` file in `web/` directory
2. Added all required variables from `env.example`
3. Restarted the development server

### Firebase connection errors

1. Check your Firebase config values
2. Verify Firestore is created
3. Check Firebase Security Rules

### OpenAI API errors

1. Verify API key is correct
2. Check you have credits in your OpenAI account
3. Ensure API key has proper permissions

### Port already in use

```bash
# Kill process on port 3000 (web) or 19000 (Expo)
# On Mac/Linux:
lsof -ti:3000 | xargs kill

# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## Next Steps

- Read [README.md](README.md) for detailed documentation
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- Review [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md) before going live

## Need Help?

- Check the [troubleshooting section](../README.md#troubleshooting)
- Review [Firebase documentation](https://firebase.google.com/docs)
- Check [OpenAI API documentation](https://platform.openai.com/docs)

---

**Ready to build something amazing! 🎉**
