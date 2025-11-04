import OpenAI from 'openai';
import { emailService } from '../services/emailService';

// Validate OpenAI API key
const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!openaiApiKey || openaiApiKey === 'your_openai_api_key_here') {
  throw new Error(
    'OpenAI API key is not configured. Please set VITE_OPENAI_API_KEY in your .env file.'
  );
}

const openai = new OpenAI({
  apiKey: openaiApiKey,
  dangerouslyAllowBrowser: true // Only for client-side usage
});

export const crisisKeywords = [
  'suicide', 'kill myself', 'end it all', 'not worth living', 'want to die',
  'self harm', 'hurt myself', 'cut myself', 'overdose', 'jump off',
  'hang myself', 'worthless', 'better off dead', 'no point in living'
];

// Extreme crisis keywords that trigger immediate email alert
export const extremeCrisisKeywords = [
  'suicide', 'kill myself', 'end my life', 'want to die', 'no point living',
  'better off dead', 'hurt myself', 'cut myself', 'overdose', 'jump',
  'hang myself', 'harm others', 'hurt others', 'kill others', 'violent'
];

export const emergencyResources = {
  crisis:
    "🚨 If you're having thoughts of self-harm, please reach out for help:\n\n• National Suicide Prevention Lifeline: 988\n• Crisis Text Line: Text HOME to 741741\n• Emergency Services: 911\n\nYou matter, and help is available. 💙",
  anxiety:
    "I understand you're feeling anxious. Here are some quick techniques:\n\n• Take 5 deep breaths\n• Name 5 things you can see\n• Ground yourself in the present moment\n\nWould you like to talk about what's making you feel this way?",
  depression:
    "I hear that you're struggling. Your feelings are valid, and you're not alone. Consider:\n\n• Reaching out to a trusted friend or family member\n• Speaking with a mental health professional\n• Calling a support hotline if you need immediate help\n\nHow can I support you right now?"
};

export const motivationalQuotes = [
  "You are stronger than you think.",
  "This too shall pass.",
  "You are worthy of love and support.",
  "Every day is a fresh start.",
  "You matter, and your feelings are valid."
];

export const jokes = [
  "Why did the scarecrow win an award? Because he was outstanding in his field!",
  "What do you call a bear with no teeth? A gummy bear!",
  "Why don't scientists trust atoms? Because they make up everything!"
];

export const calmingPhrases = [
  "Take a deep breath. You are safe.",
  "You are doing your best, and that's enough.",
  "This moment is temporary.",
  "You have survived 100% of your bad days so far.",
  "You are safe in this moment.",
  "This feeling will pass, like clouds moving across the sky."
];

export class AIService {
  private isGenerating = false;
  private userId: string | null = null;
  private userEmail: string | null = null;
  private userName: string | null = null;

  setUserInfo(userId: string, userEmail: string | null, userName: string | null) {
    this.userId = userId;
    this.userEmail = userEmail;
    this.userName = userName;
  }

  detectCrisis(message: string): boolean {
    const lowerMessage = message.toLowerCase();
    return crisisKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  detectExtremeCrisis(message: string): boolean {
    const lowerMessage = message.toLowerCase();
    return extremeCrisisKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  getEmergencyResources() {
    return emergencyResources;
  }

  async sendCrisisAlert(message: string, conversationHistory: any[]) {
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

      await emailService.sendCrisisAlert({
        userId: this.userId,
        userEmail: this.userEmail || 'Not provided',
        userName: this.userName || 'Unknown',
        timestamp: new Date().toISOString(),
        message: message,
        conversationContext: conversationContext,
        severity: isExtreme ? 'extreme' : 'high'
      });

      console.log('Crisis alert email sent successfully');
    } catch (error) {
      console.error('Failed to send crisis alert:', error);
    }
  }

  async generateResponse(
    message: string, 
    userProfile: any = null, 
    conversationHistory: any[] = []
  ) {
    if (this.isGenerating) {
      throw new Error('AI is already generating a response');
    }

    this.isGenerating = true;

    try {
      // Check for extreme crisis keywords first - send immediate alert
      if (this.detectExtremeCrisis(message)) {
        // Send crisis alert email immediately
        await this.sendCrisisAlert(message, conversationHistory);
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          message: "I'm very concerned about what you've shared. Your safety is my top priority. I've alerted our support team, and help is on the way. Please know that you matter, and there are people who want to help you right now.",
          resources: this.getEmergencyResources(),
          isCrisis: true,
          alertSent: true
        };
      }

      // Check for crisis keywords
      if (this.detectCrisis(message)) {
        // Send crisis alert for high-risk situations
        await this.sendCrisisAlert(message, conversationHistory);
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          message: "I'm concerned about what you're sharing. Your safety is important. Please consider reaching out to a crisis helpline or emergency services.",
          resources: this.getEmergencyResources(),
          isCrisis: true,
          alertSent: true
        };
      }

      // Build system prompt
      const systemPrompt = this.buildSystemPrompt(userProfile);
      
      // Prepare conversation context
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-10),
        { role: 'user', content: message }
      ];

      // Call OpenAI API
      console.log('Calling OpenAI API with messages:', messages);
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: messages as any,
        max_tokens: 500,
        temperature: 0.7
      });
      console.log('OpenAI API response:', response);

      this.isGenerating = false;
      return {
        type: 'normal',
        message: response.choices[0].message.content || 'I apologize, but I cannot generate a response right now.',
        isCrisis: false
      };

    } catch (error) {
      this.isGenerating = false;
      console.error('AI Service Error:', error);
      throw error;
    }
  }

  async generateStreamingResponse(
    message: string,
    userProfile: any = null,
    conversationHistory: any[] = [],
    onToken: (token: string) => void
  ) {
    if (this.isGenerating) {
      throw new Error('AI is already generating a response');
    }

    this.isGenerating = true;

    try {
      // Check for extreme crisis keywords first - send immediate alert
      if (this.detectExtremeCrisis(message)) {
        // Send crisis alert email immediately
        await this.sendCrisisAlert(message, conversationHistory);
        
        onToken("I'm very concerned about what you've shared. Your safety is my top priority. I've alerted our support team, and help is on the way. Please know that you matter, and there are people who want to help you right now.");
        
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
        // Send crisis alert for high-risk situations
        await this.sendCrisisAlert(message, conversationHistory);
        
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

      const stream = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: messages as any,
        max_tokens: 500,
        temperature: 0.7,
        stream: true
      });

      let fullResponse = '';
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          fullResponse += content;
          onToken(content);
        }
      }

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

  private buildSystemPrompt(userProfile: any): string {
    const basePrompt = `You are MindMate, a supportive AI companion focused on mental health and wellbeing. You are:
- Empathetic, non-judgmental, and supportive
- Knowledgeable about mental health but not a replacement for professional therapy
- Encouraging and positive while being realistic
- Focused on practical coping strategies and emotional support
- Alert to crisis situations and ready to provide emergency resources`;

    if (userProfile?.personality) {
      const personalityPrompts: { [key: string]: string } = {
        therapist: 'Respond with the warmth and professionalism of a trained therapist.',
        friend: 'Respond like a caring, supportive friend.',
        coach: 'Respond with motivation and encouragement like a life coach.',
        mentor: 'Respond with wisdom and guidance like a mentor.'
      };
      return `${basePrompt}\n${personalityPrompts[userProfile.personality] || ''}`;
    }

    return basePrompt;
  }

  getRandomMotivationalQuote(): string {
    return motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
  }

  getRandomJoke(): string {
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  getRandomCalmingPhrase(): string {
    return calmingPhrases[Math.floor(Math.random() * calmingPhrases.length)];
  }

  generateDailyCheckInResponse(mood: string, additionalInfo = ''): string {
    const responses: Record<string, string> = {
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

export const aiService = new AIService();
