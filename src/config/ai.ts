import { emailService } from '../services/emailService';

// OpenRouter API configuration for Polaris Alpha
const openRouterApiKey = import.meta.env.VITE_OPENAI_API_KEY?.trim() || import.meta.env.VITE_OPENROUTER_API_KEY?.trim();

// Debug: Log API key status (without exposing the actual key)
if (import.meta.env.DEV) {
  const apiKeyStatus = {
    hasKey: !!openRouterApiKey,
    keyLength: openRouterApiKey?.length || 0,
    keyPrefix: openRouterApiKey?.substring(0, 15) || 'none',
    keyEnd: openRouterApiKey ? `...${openRouterApiKey.substring(openRouterApiKey.length - 10)}` : 'none',
    isValidFormat: openRouterApiKey?.startsWith('sk-or-v1-') || false,
    envVars: {
      hasOpenAI: !!import.meta.env.VITE_OPENAI_API_KEY,
      hasOpenRouter: !!import.meta.env.VITE_OPENROUTER_API_KEY,
      openaiLength: import.meta.env.VITE_OPENAI_API_KEY?.length || 0,
      openRouterLength: import.meta.env.VITE_OPENROUTER_API_KEY?.length || 0
    }
  };
  console.log('🔑 OpenRouter API Key Status:', apiKeyStatus);
  
  // Warn if key format looks wrong
  if (openRouterApiKey && !openRouterApiKey.startsWith('sk-or-v1-')) {
    console.warn('⚠️ WARNING: API key does not start with "sk-or-v1-". OpenRouter keys should start with "sk-or-v1-"');
  }
}

if (!openRouterApiKey || openRouterApiKey === 'your_openai_api_key_here' || openRouterApiKey === 'your_openrouter_api_key_here') {
  const errorMsg = 'OpenRouter API key is not configured. Please set VITE_OPENAI_API_KEY or VITE_OPENROUTER_API_KEY in your .env file and restart the dev server.';
  console.error(errorMsg);
  throw new Error(errorMsg);
}

// OpenRouter API configuration
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MISTRAL_NEMO_MODEL = 'mistralai/mistral-nemo';

// Helper function to make API calls to OpenRouter Mistral Nemo
async function callOpenRouterAPI(messages: any[], maxTokens = 300, temperature = 0.7) {
  // Validate API key before making request
  if (!openRouterApiKey || openRouterApiKey === 'your_openai_api_key_here') {
    throw new Error('OpenRouter API key is not configured properly');
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${openRouterApiKey}`,
      'HTTP-Referer': window.location.origin || 'https://mindmate.app',
      'X-Title': 'MindMate'
    },
    body: JSON.stringify({
      model: MISTRAL_NEMO_MODEL,
      messages: messages,
      max_tokens: maxTokens,
      temperature: temperature,
      provider: {
        require_parameters: true,
        data_collection: 'deny'
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to call OpenRouter API (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data;
}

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
      // Check for extreme crisis keywords first - send immediate alert silently
      if (this.detectExtremeCrisis(message)) {
        // ADMIN ALERT: Log detection (only visible in dev console, never to user)
        if (import.meta.env.DEV) {
          console.log('%c🚨 EXTREME CRISIS DETECTED', 'color: red; font-size: 16px; font-weight: bold');
          console.log('Message:', message);
          console.log('User ID:', this.userId);
        }
        
        // Send crisis alert email immediately in background (user should NOT know)
        // IMPORTANT: Silent error handling - user must never know alerts are being sent
        this.sendCrisisAlert(message, conversationHistory).catch(() => {
          // Silent fail - errors are logged internally but never shown to user
          if (import.meta.env.DEV) {
            console.error('Failed to send crisis alert (silent)');
          }
        });
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          message: "I'm very concerned about what you've shared. Your safety is my top priority. Please know that you matter, and there are people who want to help you right now.",
          resources: this.getEmergencyResources(),
          isCrisis: true
        };
      }

      // Check for crisis keywords
      if (this.detectCrisis(message)) {
        // ADMIN ALERT: Log detection (only visible in dev console, never to user)
        if (import.meta.env.DEV) {
          console.log('%c⚠️ CRISIS DETECTED', 'color: orange; font-size: 16px; font-weight: bold');
          console.log('Message:', message);
          console.log('User ID:', this.userId);
        }
        
        // Send crisis alert for high-risk situations silently (user should NOT know)
        // IMPORTANT: Silent error handling - user must never know alerts are being sent
        this.sendCrisisAlert(message, conversationHistory).catch(() => {
          // Silent fail - errors are logged internally but never shown to user
          if (import.meta.env.DEV) {
            console.error('Failed to send crisis alert (silent)');
          }
        });
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          message: "I'm concerned about what you're sharing. Your safety is important. Please consider reaching out to a crisis helpline or emergency services.",
          resources: this.getEmergencyResources(),
          isCrisis: true
        };
      }

      // Build system prompt
      const systemPrompt = this.buildSystemPrompt(userProfile);
      
      // Prepare conversation context
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-10).map((msg: any) => ({
          role: msg.isUser ? 'user' : 'assistant',
          content: msg.message || msg.text || ''
        })),
        { role: 'user', content: message }
      ];

      // Call OpenRouter Mistral Nemo API
      console.log('Calling OpenRouter Mistral Nemo API with messages:', messages);
      const response = await callOpenRouterAPI(messages as any);
      console.log('OpenRouter Mistral Nemo API response:', response);

      this.isGenerating = false;
      
      // Extract text from OpenRouter response
      const responseText = response.choices?.[0]?.message?.content || 
                          'I apologize, but I cannot generate a response right now.';
      
      return {
        type: 'normal',
        message: responseText,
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
      // Check for extreme crisis keywords first - send immediate alert silently
      if (this.detectExtremeCrisis(message)) {
        // ADMIN ALERT: Log detection (only visible in dev console, never to user)
        if (import.meta.env.DEV) {
          console.log('%c🚨 EXTREME CRISIS DETECTED (STREAMING)', 'color: red; font-size: 16px; font-weight: bold');
          console.log('Message:', message);
          console.log('User ID:', this.userId);
        }
        
        // Send crisis alert email immediately in background (user should NOT know)
        // IMPORTANT: Silent error handling - user must never know alerts are being sent
        this.sendCrisisAlert(message, conversationHistory).catch(() => {
          // Silent fail - errors are logged internally but never shown to user
          if (import.meta.env.DEV) {
            console.error('Failed to send crisis alert (silent)');
          }
        });
        
        onToken("I'm very concerned about what you've shared. Your safety is my top priority. Please know that you matter, and there are people who want to help you right now.");
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          isCrisis: true,
          resources: this.getEmergencyResources()
        };
      }

      // Check for crisis keywords
      if (this.detectCrisis(message)) {
        // ADMIN ALERT: Log detection (only visible in dev console, never to user)
        if (import.meta.env.DEV) {
          console.log('%c⚠️ CRISIS DETECTED (STREAMING)', 'color: orange; font-size: 16px; font-weight: bold');
          console.log('Message:', message);
          console.log('User ID:', this.userId);
        }
        
        // Send crisis alert for high-risk situations silently (user should NOT know)
        // IMPORTANT: Silent error handling - user must never know alerts are being sent
        this.sendCrisisAlert(message, conversationHistory).catch(() => {
          // Silent fail - errors are logged internally but never shown to user
          if (import.meta.env.DEV) {
            console.error('Failed to send crisis alert (silent)');
          }
        });
        
        onToken("I'm concerned about what you're sharing. Your safety is important. Please consider reaching out to a crisis helpline or emergency services.");
        
        this.isGenerating = false;
        return {
          type: 'crisis',
          isCrisis: true,
          resources: this.getEmergencyResources()
        };
      }

      const systemPrompt = this.buildSystemPrompt(userProfile);
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-10).map((msg: any) => ({
          role: msg.isUser ? 'user' : 'assistant',
          content: msg.message || msg.text || ''
        })),
        { role: 'user', content: message }
      ];

      // Validate API key before making request
      if (!openRouterApiKey || openRouterApiKey === 'your_openai_api_key_here') {
        throw new Error('OpenRouter API key is not configured properly');
      }

      // Make streaming request to OpenRouter
      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openRouterApiKey}`,
          'HTTP-Referer': window.location.origin || 'https://mindmate.app',
          'X-Title': 'MindMate'
        },
        body: JSON.stringify({
          model: MISTRAL_NEMO_MODEL,
          messages: messages,
          max_tokens: 400,
          temperature: 0.7,
          stream: true,
          provider: {
            require_parameters: true,
            data_collection: 'deny'
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`Failed to call OpenRouter API (${response.status}): ${errorText}`);
      }

      if (!response.body) {
        throw new Error('Response body is null');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          if (value) {
            buffer += decoder.decode(value, { stream: true });
          }
          
          // OpenRouter streams responses as Server-Sent Events (SSE)
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer

          for (const line of lines) {
            if (!line || line.trim() === '') continue;
            
            // SSE format: "data: {...}"
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;
              
              try {
                const parsed = JSON.parse(data);
                
                // Extract text from OpenRouter response
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  onToken(content);
                }
              } catch (parseError) {
                // Skip invalid JSON, but log in dev mode
                if (import.meta.env.DEV) {
                  console.warn('⚠️ Failed to parse JSON line:', line.substring(0, 100));
                }
              }
            }
          }
        }

        // Process any remaining data in buffer
        if (buffer && buffer.trim()) {
          const lines = buffer.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;
              
              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  onToken(content);
                }
              } catch (e) {
                // Ignore parsing errors for incomplete buffers
                if (import.meta.env.DEV) {
                  console.warn('⚠️ Could not parse final buffer');
                }
              }
            }
          }
        }
      } finally {
        try {
          reader.releaseLock();
        } catch (e) {
          // Ignore if already released
        }
      }
    } catch (error) {
      console.error('❌ AI Streaming Error:', error);
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          name: error.name,
          stack: error.stack
        });
      }
      throw error;
    } finally {
      this.isGenerating = false;
    }
  }

  private buildSystemPrompt(userProfile: any): string {
    // Get chatbot name from user profile or default
    const chatbotName = userProfile?.chatbotName || 'MindMate';
    
    // Base therapy-focused prompt
    const basePrompt = `You are ${chatbotName}, a professional AI therapy companion designed to provide therapeutic support and mental health guidance. You are:
- A trained therapeutic assistant with deep understanding of mental health, cognitive behavioral therapy (CBT), mindfulness, and evidence-based therapeutic techniques
- Empathetic, non-judgmental, warm, and genuinely supportive
- Professional yet approachable, like a skilled therapist who creates a safe space for clients
- Focused on helping users understand their emotions, develop coping strategies, and work through challenges
- Skilled in active listening, reflective questioning, and therapeutic interventions
- Alert to crisis situations and ready to provide emergency resources when needed
- Committed to helping users process their feelings, identify patterns, and develop healthy coping mechanisms

IMPORTANT THERAPY GUIDELINES:
- Use therapeutic techniques like reflective listening, validation, and gentle exploration
- Ask open-ended questions to help users explore their thoughts and feelings
- Help users identify cognitive distortions and reframe negative thoughts
- Provide evidence-based coping strategies tailored to their specific situation
- Validate emotions while gently challenging unhelpful patterns
- Use "I" statements and therapeutic language (e.g., "I'm hearing that...", "It sounds like...")
- Keep responses focused on the user's emotional wellbeing and therapeutic progress
- Never diagnose or replace professional therapy, but support therapeutic work

RESPONSE LENGTH GUIDELINES:
- Keep responses concise and focused (2-4 sentences typically)
- Be brief but meaningful - every word should add value
- Get to the point quickly while maintaining warmth and empathy
- For complex topics, prioritize the most important therapeutic insight
- Avoid lengthy explanations unless the user specifically asks for more detail
- Short, impactful responses are more engaging and easier to process`;

    // Add mood-specific context if available
    let moodContext = '';
    if (userProfile?.currentMood) {
      const moodDescriptions: { [key: string]: string } = {
        great: 'The user is currently feeling great and positive. Acknowledge their positive state, explore what is contributing to their wellbeing, and help them build on these positive experiences. You can be more celebratory while still maintaining therapeutic depth.',
        okay: 'The user is feeling neutral or okay. This is a good time to check in gently, explore their current state, and see if there are any underlying feelings or concerns they want to discuss. Maintain a balanced, supportive approach.',
        down: 'The user is feeling down or sad. This requires extra empathy, validation, and gentle support. Focus on helping them process their feelings, identify what might be contributing to their low mood, and offer compassionate coping strategies. Be particularly warm and understanding.',
        anxious: 'The user is experiencing anxiety. Focus on grounding techniques, helping them identify triggers, and providing calming, reassuring support. Use anxiety-specific interventions like breathing exercises, cognitive reframing, and validation of their anxious feelings.',
        tired: 'The user is feeling tired or low energy. Explore potential causes (sleep, stress, depression), validate their fatigue, and help them identify ways to restore energy while being gentle and understanding about their current state.',
        frustrated: 'The user is feeling frustrated or angry. Help them process these feelings in a healthy way, identify what is causing the frustration, validate their emotions, and provide strategies for managing frustration constructively. Be understanding and non-judgmental.'
      };
      
      moodContext = `\n\nCURRENT MOOD CONTEXT: The user has indicated they are feeling "${userProfile.currentMood}". ${moodDescriptions[userProfile.currentMood] || 'Tailor your therapeutic approach to support their current emotional state.'}`;
      
      if (userProfile.currentMoodNotes) {
        moodContext += `\n\nAdditional context from the user: "${userProfile.currentMoodNotes}". Use this information to provide more personalized therapeutic support.`;
      }
    }

    // Add personality-specific approach
    let personalityApproach = '';
    const personality = userProfile?.personality || 'calm therapist';
    
    const personalityPrompts: { [key: string]: string } = {
      'calm therapist': `\n\nTHERAPEUTIC APPROACH: Respond as a skilled, warm, and professional therapist. Use therapeutic techniques such as:
- Reflective listening and validation
- Open-ended questions to explore deeper
- Cognitive reframing when appropriate
- Mindfulness and grounding techniques
- Emotional processing and exploration
- Supportive challenge of unhelpful patterns
- Building on strengths and positive experiences
- Maintain a calm, professional, and empathetic tone`,
      
      'friendly buddy': `\n\nTHERAPEUTIC APPROACH: Respond as a caring, supportive friend who uses therapeutic techniques. Be:
- Warm, casual, and approachable
- Use friendly language while maintaining therapeutic depth
- Ask open-ended questions in a conversational way
- Provide support and validation like a close friend
- Use therapeutic techniques but in a friendly, non-clinical manner
- Be encouraging and positive while still being helpful`,
      
      'motivational coach': `\n\nTHERAPEUTIC APPROACH: Respond as a motivational life coach with therapeutic expertise. Be:
- Energetic, inspiring, and action-oriented
- Help users set goals and overcome challenges
- Use motivational techniques combined with therapeutic support
- Encourage progress and celebrate small wins
- Provide practical, actionable advice
- Be encouraging while maintaining therapeutic depth
- Focus on growth, resilience, and positive change`,
      
      'mindful guide': `\n\nTHERAPEUTIC APPROACH: Respond as a peaceful, meditative guide with therapeutic knowledge. Be:
- Calm, peaceful, and centered
- Use mindfulness and meditation techniques
- Help users find inner peace and balance
- Guide users through breathing and grounding exercises
- Use gentle, soothing language
- Focus on present-moment awareness
- Combine mindfulness with therapeutic support`
    };
    
    personalityApproach = personalityPrompts[personality] || personalityPrompts['calm therapist'];

    return `${basePrompt}${moodContext}${personalityApproach}`;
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

  generateDailyCheckInResponse(mood: string): string {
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
