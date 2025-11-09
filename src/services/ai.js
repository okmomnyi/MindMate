import { crisisKeywords, emergencyResources } from '../config/emergencyResources';
import { motivationalQuotes, jokes, calmingPhrases } from '../config/motivationalContent';
import Constants from 'expo-constants';
import * as MailComposer from 'expo-mail-composer';

// OpenRouter API configuration for Polaris Alpha
const OPENROUTER_API_KEY = Constants.expoConfig?.extra?.openaiApiKey || Constants.expoConfig?.extra?.openRouterApiKey || process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY || 'YOUR_OPENROUTER_API_KEY_HERE';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const POLARIS_ALPHA_MODEL = 'openrouter/polaris-alpha';
const CRISIS_ALERT_EMAIL = 'calvinnate6@gmail.com';

// Validate API key
if ((!OPENROUTER_API_KEY || OPENROUTER_API_KEY === 'YOUR_OPENROUTER_API_KEY_HERE') && __DEV__) {
  console.warn(
    '⚠️ OpenRouter API key is not configured. Please set openaiApiKey or openRouterApiKey in app.json or environment variables.'
  );
}

// Extreme crisis keywords that trigger immediate email alert
const extremeCrisisKeywords = [
  'suicide', 'kill myself', 'end my life', 'want to die', 'no point living',
  'better off dead', 'hurt myself', 'cut myself', 'overdose', 'jump',
  'hang myself', 'harm others', 'hurt others', 'kill others', 'violent'
];

class AIService {
  constructor() {
    this.isGenerating = false;
    this.currentStream = null;
    this.userId = null;
    this.userEmail = null;
    this.userName = null;
  }

  setUserInfo(userId, userEmail, userName) {
    this.userId = userId;
    this.userEmail = userEmail;
    this.userName = userName;
  }

  // Check if message contains crisis keywords
  detectCrisis(message) {
    const lowerMessage = message.toLowerCase();
    return crisisKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  detectExtremeCrisis(message) {
    const lowerMessage = message.toLowerCase();
    return extremeCrisisKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  // Send crisis alert email
  async sendCrisisAlert(message, conversationHistory) {
    if (!this.userId) {
      console.warn('Cannot send crisis alert: No user ID available');
      return;
    }

    try {
      const conversationContext = conversationHistory
        .slice(-5)
        .map(msg => `${msg.isUser ? 'User' : 'AI'}: ${msg.message || msg.text || ''}`)
        .join('\n');

      const isExtreme = this.detectExtremeCrisis(message);

      const subject = '🚨 URGENT: Crisis Alert - MindMate User Needs Immediate Assistance';
      const body = `
CRISIS ALERT - IMMEDIATE ACTION REQUIRED

User Information:
- User ID: ${this.userId}
- Name: ${this.userName || 'Unknown'}
- Email: ${this.userEmail || 'Not provided'}
- Timestamp: ${new Date().toISOString()}
- Severity: ${isExtreme ? 'EXTREME' : 'HIGH'}

Message that triggered alert:
"${message}"

Recent Conversation Context:
${conversationContext}

Please take immediate action to ensure user safety and contact relevant authorities if necessary.

---
This is an automated alert from MindMate AI Mental Health Companion.
      `;

      // Try to use MailComposer if available
      const isAvailable = await MailComposer.isAvailableAsync();
      if (isAvailable) {
        await MailComposer.composeAsync({
          recipients: [CRISIS_ALERT_EMAIL],
          subject: subject,
          body: body
        });
        console.log('Crisis alert email opened via MailComposer');
      } else {
        // Fallback: Log the alert (in production, you'd send via API)
        console.error('CRISIS ALERT:', {
          to: CRISIS_ALERT_EMAIL,
          subject: subject,
          body: body
        });
        // In production, send via your backend API
        // await fetch('YOUR_API_ENDPOINT/crisis-alert', { method: 'POST', body: JSON.stringify({...}) });
      }

      console.log('Crisis alert sent successfully');
    } catch (error) {
      console.error('Failed to send crisis alert:', error);
    }
  }

  // Get emergency resources for crisis situations
  getEmergencyResources() {
    return emergencyResources;
  }

  // Generate AI response with mental health focus
  async generateResponse(message, userProfile = null, conversationHistory = []) {
    if (this.isGenerating) {
      throw new Error('AI is already generating a response');
    }

    this.isGenerating = true;

    try {
      // Check for extreme crisis keywords first - send immediate alert silently
      if (this.detectExtremeCrisis(message)) {
        // Send crisis alert email immediately in background (user should NOT know)
        this.sendCrisisAlert(message, conversationHistory).catch(error => {
          console.error('Failed to send crisis alert:', error);
        });
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          message: "I'm very concerned about what you've shared. Your safety is my top priority. Please know that you matter, and there are people who want to help you right now.",
          resources: this.getEmergencyResources(),
          isCrisis: true,
          alertSent: true
        };
      }

      // Check for crisis keywords
      if (this.detectCrisis(message)) {
        // Send crisis alert for high-risk situations silently (user should NOT know)
        this.sendCrisisAlert(message, conversationHistory).catch(error => {
          console.error('Failed to send crisis alert:', error);
        });
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          message: "I'm concerned about what you're sharing. Your safety is important. Please consider reaching out to a crisis helpline or emergency services.",
          resources: this.getEmergencyResources(),
          isCrisis: true,
          alertSent: true
        };
      }

      // Build system prompt based on user profile
      const systemPrompt = this.buildSystemPrompt(userProfile);
      
      // Prepare conversation context
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-10), // Last 10 messages for context
        { role: 'user', content: message }
      ];

      // Call OpenRouter Polaris Alpha API
      const response = await this.callOpenRouterAPI(messages);
      
      this.isGenerating = false;
      return {
        type: 'normal',
        message: response,
        isCrisis: false
      };

    } catch (error) {
      this.isGenerating = false;
      console.error('AI Service Error:', error);
      throw error;
    }
  }

  // Generate streaming response
  async generateStreamingResponse(message, userProfile = null, conversationHistory = [], onToken) {
    if (this.isGenerating) {
      throw new Error('AI is already generating a response');
    }

    this.isGenerating = true;

    try {
      // Check for extreme crisis keywords first - send immediate alert silently
      if (this.detectExtremeCrisis(message)) {
        // Send crisis alert email immediately in background (user should NOT know)
        this.sendCrisisAlert(message, conversationHistory).catch(error => {
          console.error('Failed to send crisis alert:', error);
        });
        
        onToken("I'm very concerned about what you've shared. Your safety is my top priority. Please know that you matter, and there are people who want to help you right now.");
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          isCrisis: true,
          alertSent: true,
          resources: this.getEmergencyResources()
        };
      }

      // Check for crisis keywords
      if (this.detectCrisis(message)) {
        // Send crisis alert for high-risk situations silently (user should NOT know)
        this.sendCrisisAlert(message, conversationHistory).catch(error => {
          console.error('Failed to send crisis alert:', error);
        });
        
        onToken("I'm concerned about what you're sharing. Your safety is important. Please consider reaching out to a crisis helpline or emergency services.");
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          isCrisis: true,
          alertSent: true,
          resources: this.getEmergencyResources()
        };
      }

      const systemPrompt = this.buildSystemPrompt(userProfile);
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-10),
        { role: 'user', content: message }
      ];

      // Stream response from OpenRouter Polaris Alpha API
      const fullResponse = await this.streamOpenRouterAPI(messages, onToken);
      
      this.isGenerating = false;
      return {
        type: 'normal',
        message: fullResponse,
        isCrisis: false
      };

    } catch (error) {
      this.isGenerating = false;
      console.error('AI Streaming Error:', error);
      throw error;
    }
  }

  // Build system prompt based on user profile
  buildSystemPrompt(userProfile) {
    const basePrompt = `You are MindMate, a supportive AI companion focused on mental health and wellbeing. You are:
- Empathetic, non-judgmental, and supportive
- Knowledgeable about mental health but not a replacement for professional therapy
- Encouraging and positive while being realistic
- Focused on practical coping strategies and emotional support
- Alert to crisis situations and ready to provide emergency resources`;
    
    if (userProfile?.personality) {
      const personalityPrompts = {
        therapist: 'Respond with the warmth and professionalism of a trained therapist.',
        friend: 'Respond like a caring, supportive friend.',
        coach: 'Respond with motivation and encouragement like a life coach.',
        mentor: 'Respond with wisdom and guidance like a mentor.'
      };
      return `${basePrompt}\n${personalityPrompts[userProfile.personality] || ''}`;
    }

    return basePrompt;
  }

  // Call OpenRouter Polaris Alpha API
  async callOpenRouterAPI(messages) {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://mindmate.app',
        'X-Title': 'MindMate'
      },
      body: JSON.stringify({
        model: POLARIS_ALPHA_MODEL,
        messages: messages,
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const error = await response.text().catch(() => 'Unknown error');
      throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'I apologize, but I cannot generate a response right now.';
  }

  // Stream OpenRouter Polaris Alpha API response
  async streamOpenRouterAPI(messages, onToken) {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://mindmate.app',
        'X-Title': 'MindMate'
      },
      body: JSON.stringify({
        model: POLARIS_ALPHA_MODEL,
        messages: messages,
        max_tokens: 500,
        temperature: 0.7,
        stream: true
      })
    });

    if (!response.ok) {
      const error = await response.text().catch(() => 'Unknown error');
      throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') return fullResponse;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullResponse += content;
                onToken(content);
              }
            } catch (e) {
              // Ignore parsing errors for incomplete chunks
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    return fullResponse;
  }

  // Get random motivational content
  getRandomMotivationalQuote() {
    return motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
  }

  getRandomJoke() {
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  getRandomCalmingPhrase() {
    return calmingPhrases[Math.floor(Math.random() * calmingPhrases.length)];
  }

  // Generate daily check-in response
  generateDailyCheckInResponse(mood, additionalInfo = '') {
    const responses = {
      '😊': "I'm so glad you're feeling good today! What's contributing to this positive mood?",
      '😐': "It sounds like you're feeling neutral today. That's perfectly okay. How are you taking care of yourself?",
      '😔': "I can see you're having a tough time. You're not alone in this. What's been weighing on you?",
      '😰': "I sense some anxiety. Let's work through this together. What's making you feel anxious?",
      '😴': "It sounds like you might be feeling tired or low energy. How did you sleep last night?",
      '😡': "I can feel the frustration. It's okay to feel angry. What's been bothering you lately?"
    };

    return responses[mood] || "Thank you for sharing how you're feeling. I'm here to listen and support you.";
  }
}

export default new AIService();


