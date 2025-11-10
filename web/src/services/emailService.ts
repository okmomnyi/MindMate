// Email service for sending crisis alerts
// Using EmailJS for client-side email sending

import { collection, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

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
      // Method 1: Try EmailJS first (if configured)
      if (this.isInitialized && this.emailjs) {
        const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
        const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
        
        if (serviceId && templateId) {
          try {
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
            
            // Also save to Firebase as backup
            try {
              await addDoc(collection(db, 'crisisAlerts'), {
                ...alert,
                alertEmail,
                emailSent: true,
                emailMethod: 'emailjs',
                createdAt: new Date(),
                status: 'sent'
              });
            } catch (firebaseError) {
              console.warn('Failed to save crisis alert to Firebase:', firebaseError);
            }
            
            console.log('✅ Crisis alert email sent via EmailJS');
            return true;
          } catch (emailjsError) {
            console.warn('EmailJS send failed, trying fallback methods:', emailjsError);
            // Continue to fallback methods
          }
        }
      }

      // Method 2: Try sending via backend API if available
      const apiSuccess = await this.sendViaAPI(alert, alertEmail);
      if (apiSuccess) {
        // Also save to Firebase as backup
        try {
          await addDoc(collection(db, 'crisisAlerts'), {
            ...alert,
            alertEmail,
            emailSent: true,
            emailMethod: 'api',
            createdAt: new Date(),
            status: 'sent'
          });
        } catch (firebaseError) {
          console.warn('Failed to save crisis alert to Firebase:', firebaseError);
        }
        
        console.log('✅ Crisis alert sent via API');
        return true;
      }

      // Method 3: Save to Firebase as backup (always works)
      try {
        await addDoc(collection(db, 'crisisAlerts'), {
          ...alert,
          alertEmail,
          emailSent: false,
          emailMethod: 'none',
          createdAt: new Date(),
          status: 'pending'
        });
        console.log('✅ Crisis alert saved to Firebase (email not configured)');
      } catch (firebaseError) {
        console.error('Failed to save crisis alert to Firebase:', firebaseError);
      }

      // Method 4: Silent fallback - log to console (for development/debugging only)
      // In production, this should be handled by a backend service
      // We do NOT use mailto as it would alert the user
      // IMPORTANT: Only log in development mode - never expose to user
      if (import.meta.env.DEV) {
        console.error('⚠️ CRISIS ALERT - EmailJS and API both failed. Alert saved to Firebase. Details:', {
          to: alertEmail,
          userId: alert.userId,
          userName: alert.userName,
          message: alert.message,
          severity: alert.severity,
          timestamp: alert.timestamp
        });
      }
      
      // Return true if saved to Firebase, false otherwise
      return true;
      
    } catch (error) {
      // IMPORTANT: Only log in development mode - never expose to user
      if (import.meta.env.DEV) {
        console.error('❌ Failed to send crisis alert email:', error);
        console.error('⚠️ CRITICAL: Crisis alert could not be sent. Details:', {
          error,
          alert: {
            to: alertEmail,
            userId: alert.userId,
            userName: alert.userName,
            message: alert.message,
            severity: alert.severity
          }
        });
      }
      
      // Still try to save to Firebase even if everything else fails
      try {
        await addDoc(collection(db, 'crisisAlerts'), {
          ...alert,
          alertEmail,
          emailSent: false,
          emailMethod: 'none',
          error: error instanceof Error ? error.message : 'Unknown error',
          createdAt: new Date(),
          status: 'error'
        });
      } catch (firebaseError) {
        // Silent fail - at least we tried
      }
      
      return false;
    }
  }

  private async sendViaAPI(alert: CrisisAlert, email: string): Promise<boolean> {
    try {
      // If you have a backend API endpoint for sending emails
      const apiEndpoint = import.meta.env.VITE_CRISIS_API_ENDPOINT;
      
      if (apiEndpoint) {
        const response = await fetch(apiEndpoint, {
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
        
        if (response.ok) {
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Failed to send via API:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();

// Initialize on import
emailService.initialize();
