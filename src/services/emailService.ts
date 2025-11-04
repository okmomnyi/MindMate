// Email service for sending crisis alerts
// Using EmailJS for client-side email sending

interface CrisisAlert {
  userId: string;
  userEmail: string;
  userName: string;
  timestamp: string;
  message: string;
  conversationContext: string;
  severity: 'extreme' | 'high';
}

class EmailService {
  private emailjs: any = null;
  private isInitialized = false;

  async initialize() {
    try {
      // Dynamically import emailjs
      const emailjsModule = await import('@emailjs/browser');
      this.emailjs = emailjsModule;
      
      // Initialize EmailJS with public key
      const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
      if (publicKey) {
        this.emailjs.init(publicKey);
        this.isInitialized = true;
      } else {
        console.warn('EmailJS public key not configured. Crisis alerts will not be sent via email.');
      }
    } catch (error) {
      console.error('Failed to initialize EmailJS:', error);
      // Fallback to direct email API if EmailJS fails
    }
  }

  async sendCrisisAlert(alert: CrisisAlert): Promise<boolean> {
    const alertEmail = import.meta.env.VITE_CRISIS_ALERT_EMAIL || 'calvinnate6@gmail.com';
    
    try {
      // Method 1: Try EmailJS first
      if (this.isInitialized && this.emailjs) {
        const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
        const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
        
        if (serviceId && templateId) {
          await this.emailjs.send(serviceId, templateId, {
            to_email: alertEmail,
            user_name: alert.userName || 'Unknown User',
            user_email: alert.userEmail || 'No email provided',
            user_id: alert.userId,
            timestamp: alert.timestamp,
            message: alert.message,
            conversation_context: alert.conversationContext,
            severity: alert.severity,
            alert_type: 'CRISIS_ALERT',
            subject: `🚨 URGENT: Crisis Alert - MindMate User Needs Immediate Assistance`
          });
          
          console.log('Crisis alert email sent via EmailJS');
          return true;
        }
      }

      // Method 2: Fallback to mailto link (less reliable but works)
      this.sendViaMailto(alert, alertEmail);
      
      // Method 3: Try sending via backend API if available
      await this.sendViaAPI(alert, alertEmail);
      
      return true;
    } catch (error) {
      console.error('Failed to send crisis alert email:', error);
      
      // Last resort: Use mailto
      this.sendViaMailto(alert, alertEmail);
      
      return false;
    }
  }

  private sendViaMailto(alert: CrisisAlert, email: string) {
    const subject = encodeURIComponent('🚨 URGENT: Crisis Alert - MindMate User Needs Immediate Assistance');
    const body = encodeURIComponent(`
CRISIS ALERT - IMMEDIATE ACTION REQUIRED

User Information:
- User ID: ${alert.userId}
- Name: ${alert.userName || 'Unknown'}
- Email: ${alert.userEmail || 'Not provided'}
- Timestamp: ${alert.timestamp}
- Severity: ${alert.severity.toUpperCase()}

Message that triggered alert:
"${alert.message}"

Recent Conversation Context:
${alert.conversationContext}

Please take immediate action to ensure user safety and contact relevant authorities if necessary.

---
This is an automated alert from MindMate AI Mental Health Companion.
    `);
    
    const mailtoLink = `mailto:${email}?subject=${subject}&body=${body}`;
    window.open(mailtoLink, '_blank');
  }

  private async sendViaAPI(alert: CrisisAlert, email: string) {
    try {
      // If you have a backend API endpoint for sending emails
      const apiEndpoint = import.meta.env.VITE_CRISIS_API_ENDPOINT;
      
      if (apiEndpoint) {
        await fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: email,
            subject: '🚨 URGENT: Crisis Alert - MindMate User Needs Immediate Assistance',
            alert: alert
          })
        });
      }
    } catch (error) {
      console.error('Failed to send via API:', error);
    }
  }
}

export const emailService = new EmailService();

// Initialize on import
emailService.initialize();
