# 🔐 Secure API Key Setup Guide

## ⚠️ **IMPORTANT: API Key Security**

Your OpenAI API key has been removed from the code for security. Follow these steps to set it up securely:

## 🚀 **Quick Setup**

### 1. Create Environment File
```bash
# Copy the example file
cp env.example .env

# Edit the .env file with your actual API key
```

### 2. Add Your OpenAI API Key
Open `.env` file and replace:
```env
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

With your actual API key from [OpenAI Platform](https://platform.openai.com/api-keys):
```env
VITE_OPENAI_API_KEY=sk-proj-your-actual-api-key-here
```

### 3. Restart Development Server
```bash
npm run dev
```

## 🔒 **Security Best Practices**

### ✅ **DO:**
- Keep your `.env` file in `.gitignore` (already done)
- Use environment variables for API keys
- Never commit API keys to version control
- Use different API keys for development/production

### ❌ **DON'T:**
- Hardcode API keys in source code
- Share API keys in chat/email
- Commit `.env` files to git
- Use production keys in development

## 🛡️ **Production Deployment**

For production deployment, set environment variables in your hosting platform:

### Vercel
```bash
vercel env add VITE_OPENAI_API_KEY
```

### Netlify
Add in Netlify dashboard → Site settings → Environment variables

### Firebase Hosting
```bash
firebase functions:config:set openai.api_key="your_key_here"
```

## 🔧 **Troubleshooting**

### API Key Not Working?
1. Check if `.env` file exists in `web/` directory
2. Verify the key starts with `sk-proj-`
3. Ensure no extra spaces in the `.env` file
4. Restart the development server

### Still Not Working?
1. Open browser console (F12)
2. Check for error messages
3. Verify the API key is loaded: `console.log(import.meta.env.VITE_OPENAI_API_KEY)`

## 📁 **File Structure**
```
web/
├── .env                 # Your API keys (DO NOT COMMIT)
├── env.example         # Template file (safe to commit)
├── .gitignore         # Excludes .env from git
└── src/config/ai.ts   # Uses environment variables
```

## 🎯 **Next Steps**

1. **Create `.env` file** with your API key
2. **Restart the server**: `npm run dev`
3. **Test the AI**: Click "Test AI" button in the app
4. **Start chatting**: Send a message to test the AI

Your API key is now secure and properly configured! 🚀


