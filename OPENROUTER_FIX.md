# 🔧 OpenRouter API 401 Error - Fix Guide

## Problem
You're getting a 401 error: "No cookie auth credentials found" even though your API key is in the `.env` file.

## ✅ What I've Fixed
1. ✅ Updated error messages to mention OpenRouter (not OpenAI)
2. ✅ Added better debugging logs
3. ✅ Added API key format validation
4. ✅ Improved error handling

## 🔍 Root Cause
The 401 error "No cookie auth credentials found" from OpenRouter usually means:
1. **API key not activated** - The key needs to be activated in OpenRouter dashboard
2. **No credits** - Your OpenRouter account has no credits
3. **Invalid key** - The key might be invalid or expired

## 🛠️ Solution Steps

### Step 1: Verify API Key in OpenRouter Dashboard
1. Go to https://openrouter.ai/keys
2. Check if your API key is listed and **activated**
3. If not activated, click to activate it

### Step 2: Check Account Credits
1. Go to https://openrouter.ai/credits
2. Make sure you have credits in your account
3. If no credits, add some credits

### Step 3: Verify API Key Format
Your API key should:
- Start with `sk-or-v1-`
- Be about 70+ characters long
- Your key: `sk-or-v1-e2f3853eaada...` ✅ (looks correct)

### Step 4: Test API Key Directly
```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer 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" \
  -H "HTTP-Referer: http://localhost:3000" \
  -H "X-Title: MindMate" \
  -d '{
    "model": "moonshot/moonshot-k2-32k",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

If this works, the issue is with the app. If it doesn't, the issue is with the API key.

### Step 5: Generate New API Key (if needed)
1. Go to https://openrouter.ai/keys
2. Generate a new API key
3. Update your `.env` file:
   ```
   VITE_MOONSHOT_API_KEY=sk-or-v1-YOUR_NEW_KEY_HERE
   ```
4. **Restart the dev server**

## 🚨 Important: Restart Dev Server
After updating the `.env` file, you **MUST** restart the dev server:
```bash
# Stop server (Ctrl+C)
# Then restart:
npm run dev
```

## 🔍 Debugging
After restarting, check the browser console for:
- `🔑 API Key Status:` - Should show `hasKey: true` and `isValidFormat: true`
- `📤 Sending request to OpenRouter:` - Shows the request being sent
- `❌ OpenRouter API Error:` - Shows detailed error info

## 📞 If Still Not Working
1. Check OpenRouter dashboard to verify key is active
2. Check if you have credits
3. Try generating a new API key
4. Test the key directly with curl (above)
5. Check browser console for detailed error logs

