import axios from 'axios';

// Use environment variables for API key (configure via app.json extra field or .env)
const OPENROUTER_API_KEY = process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY || 'YOUR_OPENROUTER_API_KEY_HERE';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const POLARIS_ALPHA_MODEL = 'openrouter/polaris-alpha';

// Emergency resources for crisis situations
const EMERGENCY_RESOURCES = {
  crisis: "🚨 If you're having thoughts of self-harm, please reach out for help:\n\n• National Suicide Prevention Lifeline: 988\n• Crisis Text Line: Text HOME to 741741\n• Emergency Services: 911\n\nYou matter, and help is available. 💙",
  anxiety: "I understand you're feeling anxious. Here are some quick techniques:\n\n• Take 5 deep breaths\n• Name 5 things you can see\n• Ground yourself in the present moment\n\nWould you like to talk about what's making you feel this way?",
  depression: "I hear that you're struggling. Your feelings are valid, and you're not alone. Consider:\n\n• Reaching out to a trusted friend or family member\n• Speaking with a mental health professional\n• Calling a support hotline if you need immediate help\n\nHow can I support you right now?"
};

// Personality templates
const PERSONALITY_PROMPTS = {
  therapist: "You are a calm, empathetic therapist named {botName}. Respond with warmth, understanding, and gentle guidance. Ask thoughtful questions and provide supportive advice. Keep responses concise but meaningful.",
  friend: "You are a friendly, supportive buddy named {botName}. Be casual, encouraging, and fun while still being helpful. Use a warm, conversational tone like talking to a close friend.",
  coach: "You are a motivational life coach named {botName}. Be energetic, inspiring, and action-oriented. Help users set goals, overcome challenges, and stay motivated. Be encouraging but also practical.",
  mentor: "You are a wise mentor named {botName}. Provide thoughtful guidance, share insights, and help users learn and grow. Be patient, understanding, and focus on long-term development."
};

// Crisis keywords that trigger emergency resources
const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end it all', 'self harm', 'hurt myself', 
  'don\'t want to live', 'better off dead', 'no point living'
];

const ANXIETY_KEYWORDS = [
  'anxious', 'anxiety', 'panic', 'worried', 'stressed', 'overwhelmed'
];

const DEPRESSION_KEYWORDS = [
  'depressed', 'depression', 'sad', 'hopeless', 'empty', 'worthless'
];

export const generateChatResponse = async (message, botName = 'MindMate', personality = 'friend', conversationHistory = []) => {
  try {
    // Check for crisis keywords first
    const lowerMessage = message.toLowerCase();
    
    if (CRISIS_KEYWORDS.some(keyword => lowerMessage.includes(keyword))) {
      return {
        response: EMERGENCY_RESOURCES.crisis,
        isEmergency: true
      };
    }
    
    if (ANXIETY_KEYWORDS.some(keyword => lowerMessage.includes(keyword))) {
      return {
        response: EMERGENCY_RESOURCES.anxiety,
        isEmergency: false
      };
    }
    
    if (DEPRESSION_KEYWORDS.some(keyword => lowerMessage.includes(keyword))) {
      return {
        response: EMERGENCY_RESOURCES.depression,
        isEmergency: false
      };
    }

    // Prepare system prompt with personality
    const systemPrompt = PERSONALITY_PROMPTS[personality]?.replace('{botName}', botName) || 
                        PERSONALITY_PROMPTS.friend.replace('{botName}', botName);

    // Prepare conversation history for context
    const messages = [
      {
        role: 'system',
        content: `${systemPrompt}\n\nImportant guidelines:\n- Keep responses under 150 words\n- Be supportive and positive\n- If user mentions crisis/self-harm, direct them to professional help\n- Focus on mental wellness and emotional support\n- Ask follow-up questions to keep conversation engaging`
      }
    ];

    // Add recent conversation history (last 6 messages for context)
    const recentHistory = conversationHistory.slice(-6);
    recentHistory.forEach(msg => {
      messages.push({
        role: msg.isUser ? 'user' : 'assistant',
        content: msg.text
      });
    });

    // Add current message
    messages.push({
      role: 'user',
      content: message
    });

    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: POLARIS_ALPHA_MODEL,
        messages: messages,
        max_tokens: 200,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://mindmate.app',
          'X-Title': 'MindMate'
        }
      }
    );

    return {
      response: response.data.choices[0].message.content.trim(),
      isEmergency: false
    };

  } catch (error) {
    console.error('Error generating AI response:', error);
    
    // Fallback responses
    const fallbackResponses = [
      "I'm here to listen. How are you feeling right now?",
      "That sounds important. Can you tell me more about it?",
      "I understand. What would be most helpful for you right now?",
      "Thank you for sharing that with me. How can I support you?",
      "I'm sorry I'm having trouble responding right now. Is there something specific I can help you with?"
    ];
    
    return {
      response: fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
      isEmergency: false
    };
  }
};

// Daily motivational quotes
export const getDailyQuote = () => {
  const quotes = [
    "Every day is a new beginning. Take a deep breath and start again. 🌅",
    "You are stronger than you think and more capable than you imagine. 💪",
    "Progress, not perfection. Every small step counts. 👣",
    "Your mental health matters. Be kind to yourself today. 💚",
    "Challenges are opportunities in disguise. You've got this! ✨",
    "Take time to celebrate how far you've come. 🎉",
    "It's okay to not be okay. Healing isn't linear. 🌱",
    "You deserve happiness, peace, and all good things. 🌈",
    "One day at a time, one breath at a time. You're doing great. 🫁",
    "Your feelings are valid, and your voice matters. 🗣️"
  ];
  
  const today = new Date().getDate();
  return quotes[today % quotes.length];
};

// Daily jokes for mood lifting
export const getDailyJoke = () => {
  const jokes = [
    "Why don't scientists trust atoms? Because they make up everything! 😄",
    "What do you call a bear with no teeth? A gummy bear! 🐻",
    "Why did the coffee file a police report? It got mugged! ☕",
    "What's the best thing about Switzerland? I don't know, but the flag is a big plus! 🇨🇭",
    "Why don't eggs tell jokes? They'd crack each other up! 🥚",
    "What do you call a fake noodle? An impasta! 🍝",
    "Why did the scarecrow win an award? He was outstanding in his field! 🌾",
    "What do you call a dinosaur that crashes his car? Tyrannosaurus Wrecks! 🦕",
    "Why don't skeletons fight each other? They don't have the guts! 💀",
    "What's orange and sounds like a parrot? A carrot! 🥕"
  ];
  
  const today = new Date().getDate();
  return jokes[today % jokes.length];
};
