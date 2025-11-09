# 🔧 Troubleshooting Guide

## Common Issues and Solutions

### 1. ❌ OpenRouter API 401 Error: "No cookie auth credentials found"

**Error Message:**
```
Failed to load resource: the server responded with a status of 401
OpenRouter API Error: {"error":{"message":"No cookie auth credentials found","code":401}}
```

**Possible Causes:**
1. **API Key Not Valid**: The OpenRouter API key might be invalid or expired
2. **API Key Not Activated**: The key might need to be activated in OpenRouter dashboard
3. **Insufficient Credits**: Your OpenRouter account might have no credits
4. **Dev Server Not Restarted**: Environment variables might not be loaded

**Solutions:**

#### Step 1: Verify API Key
1. Go to [OpenRouter Dashboard](https://openrouter.ai/keys)
2. Check if your API key is active
3. Verify the key format: `sk-or-v1-...`
4. Make sure you have credits in your account

#### Step 2: Restart Dev Server
```bash
# Stop the current dev server (Ctrl+C)
# Then restart it
cd web
npm run dev
```

#### Step 3: Check Environment Variable
```bash
# In web directory, verify the .env file has the key
cat .env | grep VITE_MOONSHOT_API_KEY
# or
cat .env | grep VITE_OPENAI_API_KEY
```

#### Step 4: Verify API Key in Browser Console
1. Open browser console (F12)
2. Look for the log: `🔑 API Key Status:`
3. Verify `hasKey: true` and `keyLength` is correct (should be ~70+ characters)

#### Step 5: Test API Key Directly
```bash
# Test the API key with curl
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY_HERE" \
  -H "HTTP-Referer: http://localhost:3000" \
  -H "X-Title: MindMate" \
  -d '{
    "model": "moonshot/moonshot-k2-32k",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

**If all else fails:**
- Generate a new API key in OpenRouter dashboard
- Update the `.env` file with the new key
- Restart the dev server

---

### 2. ❌ Firebase Firestore Permissions Error

**Error Message:**
```
Error saving user message: FirebaseError: Missing or insufficient permissions.
```

**Solution:**

1. **Deploy Firestore Rules**:
   ```bash
   cd web
   firebase deploy --only firestore:rules
   ```

2. **Or Set Rules in Firebase Console**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project
   - Go to Firestore Database → Rules
   - Copy the rules from `web/firestore.rules`
   - Paste and publish

3. **Verify Rules**:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /messages/{messageId} {
         allow read: if request.auth != null && 
           resource.data.userId == request.auth.uid;
         allow create: if request.auth != null && 
           request.resource.data.userId == request.auth.uid;
       }
     }
   }
   ```

---

### 3. ⚠️ React Router Future Flag Warnings

**Warning Messages:**
```
⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7.
⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7.
```

**Status:** ✅ **FIXED** - These warnings are now suppressed by adding future flags to the Router component.

---

### 4. ❌ vite.svg Favicon Error

**Error Message:**
```
Error while trying to use the following icon from the Manifest: http://localhost:3000/vite.svg
```

**Solution:**
1. Create a `public` folder in the `web` directory if it doesn't exist
2. Add a `vite.svg` file or update the manifest to use a different icon
3. Or create a simple favicon.ico file

**Quick Fix:**
```bash
cd web
mkdir -p public
# Add your favicon files to public/
```

---

### 5. 🔍 Debugging API Issues

**Check Browser Console:**
1. Open Developer Tools (F12)
2. Go to Console tab
3. Look for:
   - `🔑 API Key Status:` - Should show `hasKey: true`
   - `❌ OpenRouter API Error:` - Will show detailed error info
   - Network tab - Check the actual API request/response

**Check Network Tab:**
1. Open Developer Tools (F12)
2. Go to Network tab
3. Filter by "openrouter"
4. Click on the failed request
5. Check:
   - Request Headers (Authorization header should be present)
   - Response (should show the actual error message)

---

### 6. 🔄 Environment Variables Not Loading

**Symptoms:**
- API key shows as undefined
- Firebase config errors

**Solution:**
1. **Verify .env file exists** in `web/` directory
2. **Check variable names** start with `VITE_`
3. **Restart dev server** after changing .env
4. **Clear browser cache** and hard refresh (Ctrl+Shift+R)

**Verify in Console:**
```javascript
// In browser console
console.log(import.meta.env.VITE_MOONSHOT_API_KEY ? 'Key loaded' : 'Key missing');
```

---

## Still Having Issues?

1. **Check Logs**: Review browser console and terminal output
2. **Verify Config**: Ensure all environment variables are set
3. **Test API Key**: Use curl or Postman to test the API key directly
4. **Check Credits**: Verify OpenRouter account has credits
5. **Restart Everything**: Stop dev server, clear cache, restart

---

**Last Updated**: 2025-01-04
