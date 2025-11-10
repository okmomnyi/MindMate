# 🚨 Crisis Alert Email System Setup

This guide explains how to set up the crisis alert email system that automatically sends alerts to `calvinnate6@gmail.com` when users show signs of extreme depression or self-harm.

## How It Works

When a user's message contains crisis keywords (suicide, self-harm, etc.), the system:
1. Detects the crisis situation
2. Immediately sends an email alert to `calvinnate6@gmail.com`
3. Provides emergency resources to the user
4. Includes user information and conversation context for proper intervention

## Quick Setup (Recommended: EmailJS)

### Option 1: EmailJS (Free, Works Immediately)

1. **Sign up for EmailJS**:
   - Go to https://www.emailjs.com/
   - Create a free account
   - Free tier includes 200 emails/month

2. **Add Email Service**:
   - Go to "Email Services"
   - Choose "Gmail" or any email service
   - Connect your email account (calvinnate6@gmail.com)

3. **Create Email Template**:
   - Go to "Email Templates"
   - Create a new template
   - Use this template:

```
Subject: 🚨 URGENT: Crisis Alert - MindMate User Needs Immediate Assistance

CRISIS ALERT - IMMEDIATE ACTION REQUIRED

User Information:
- User ID: {{user_id}}
- Name: {{user_name}}
- Email: {{user_email}}
- Timestamp: {{timestamp}}
- Severity: {{severity}}

Message that triggered alert:
"{{message}}"

Recent Conversation Context:
{{conversation_context}}

Please take immediate action to ensure user safety and contact relevant authorities if necessary.

---
This is an automated alert from MindMate AI Mental Health Companion.
```

4. **Get Your Keys**:
   - Service ID: Found in "Email Services"
   - Template ID: Found in "Email Templates"
   - Public Key: Found in "Account" > "General"

5. **Add to .env**:
   ```env
   VITE_EMAILJS_SERVICE_ID=your_service_id
   VITE_EMAILJS_TEMPLATE_ID=your_template_id
   VITE_EMAILJS_PUBLIC_KEY=your_public_key
   VITE_CRISIS_ALERT_EMAIL=calvinnate6@gmail.com
   ```

### Option 2: Without EmailJS (Fallback)

If EmailJS is not configured, the system will:
- Use mailto links as a fallback
- Open email client with pre-filled crisis alert

**Note**: Mailto is less reliable. EmailJS is recommended for production.

## Testing the System

1. **Test Crisis Detection**:
   - Send a message containing: "I want to kill myself"
   - Check console for: "Crisis alert email sent successfully"
   - Check email inbox at calvinnate6@gmail.com

2. **Verify Email Content**:
   - Email should include user info
   - Message that triggered alert
   - Conversation context
   - Timestamp

## Crisis Keywords

The system detects these keywords:
- Extreme: suicide, kill myself, end my life, want to die, harm others
- High: self harm, hurt myself, cut myself, overdose, worthless

## Email Alert Content

Each alert includes:
- User ID
- User name (if available)
- User email (if available)
- Exact message that triggered alert
- Last 5 messages for context
- Timestamp
- Severity level (extreme/high)

## Production Deployment

### For Vercel/Netlify:

1. Add environment variables in dashboard:
   - `VITE_EMAILJS_SERVICE_ID`
   - `VITE_EMAILJS_TEMPLATE_ID`
   - `VITE_EMAILJS_PUBLIC_KEY`
   - `VITE_CRISIS_ALERT_EMAIL`

2. Redeploy after adding variables

### For Firebase Hosting:

Add variables to your build process or use Firebase Functions for email sending.

## Important Notes

⚠️ **Privacy & Legal**:
- Ensure you have proper consent for sending crisis alerts
- Comply with privacy regulations (GDPR, HIPAA if applicable)
- Have a clear privacy policy explaining crisis intervention

⚠️ **Response Time**:
- Set up email notifications on calvinnate6@gmail.com
- Consider using email filters to prioritize crisis alerts
- Have a response protocol in place

⚠️ **Backup System**:
- The system has multiple fallbacks (EmailJS → API → mailto)
- Monitor email delivery
- Consider adding SMS alerts for critical cases

## Support

If emails are not being sent:
1. Check EmailJS dashboard for errors
2. Verify environment variables are set correctly
3. Check browser console for errors
4. Test with mailto fallback
5. Ensure EmailJS service is active

---

**Status**: ✅ Ready for Production
**Alert Email**: calvinnate6@gmail.com
**Last Updated**: 2024
