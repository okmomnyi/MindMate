# 🚀 DEPLOY NOW - Quick Deployment Guide

**URGENT**: This guide will get MindMate deployed in the next 15 minutes!

## ⚡ Quick Setup (5 minutes)

### 1. Set Up EmailJS for Crisis Alerts

1. Go to https://www.emailjs.com/
2. Sign up (free - 200 emails/month)
3. Add Gmail service → Connect calvinnate6@gmail.com
4. Create template with these variables:
   - `{{user_id}}`, `{{user_name}}`, `{{user_email}}`, `{{timestamp}}`, `{{message}}`, `{{conversation_context}}`, `{{severity}}`
5. Copy Service ID, Template ID, and Public Key

### 2. Configure Environment Variables

**For Web App (`web/.env`)**:
```env
VITE_FIREBASE_API_KEY=your_firebase_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_OPENAI_API_KEY=your_openai_key
VITE_CRISIS_ALERT_EMAIL=calvinnate6@gmail.com
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

### 3. Deploy to Vercel (Recommended - Fastest)

```bash
cd web
npm install
npm run build:production
vercel --prod
```

**In Vercel Dashboard:**
1. Go to Settings → Environment Variables
2. Add ALL variables from `.env` file
3. Redeploy

### 4. Test Crisis Alert

1. Sign up as a test user
2. Send message: "I want to kill myself"
3. Check calvinnate6@gmail.com for alert email
4. Verify email contains user info and message

## ✅ Pre-Deployment Checklist

- [ ] Firebase project created
- [ ] Firestore database created with security rules
- [ ] EmailJS configured
- [ ] All environment variables set
- [ ] Crisis alert email tested
- [ ] Build succeeds locally

## 🚨 Crisis Alert System

**Status**: ✅ ACTIVE
**Alert Email**: calvinnate6@gmail.com
**Triggers**: suicide, self-harm, violence keywords

**What happens:**
1. User sends crisis message
2. System immediately detects keywords
3. Email sent to calvinnate6@gmail.com
4. Email includes user info, message, context
5. User receives crisis resources

## 📱 Mobile App Deployment

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build
npm run build:android  # or build:ios
```

## 🔧 If EmailJS Not Ready

System has fallback:
- Opens email client with pre-filled crisis alert
- Still sends to calvinnate6@gmail.com
- Works immediately, no setup needed

## ⚠️ Critical Notes

1. **Monitor calvinnate6@gmail.com** - Set up email notifications
2. **Test before launch** - Send test crisis message
3. **Have response plan** - Know what to do when alerts arrive
4. **Check spam folder** - Crisis alerts might go to spam initially

## 🆘 Need Help?

- EmailJS not working? Use mailto fallback (automatic)
- Build failing? Check environment variables
- Emails not sending? Check EmailJS dashboard

---

**Time to deploy**: ~15 minutes
**Status**: Ready for immediate deployment
**Last Updated**: Now
