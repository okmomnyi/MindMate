// Emergency resources and crisis hotlines
export const EMERGENCY_RESOURCES = {
  crisis: {
    title: "🚨 Crisis Support",
    message: "If you're having thoughts of self-harm, please reach out for help immediately:",
    resources: [
      {
        name: "National Suicide Prevention Lifeline",
        number: "988",
        description: "24/7 crisis support"
      },
      {
        name: "Crisis Text Line",
        number: "741741",
        description: "Text HOME for immediate help"
      },
      {
        name: "Emergency Services",
        number: "911",
        description: "For immediate emergency assistance"
      }
    ],
    footer: "You matter, and help is available. 💙"
  },
  anxiety: {
    title: "Managing Anxiety",
    techniques: [
      "Take 5 deep breaths slowly",
      "Name 5 things you can see around you",
      "Ground yourself in the present moment",
      "Try the 4-7-8 breathing technique"
    ],
    message: "I understand you're feeling anxious. Here are some quick techniques that might help:"
  },
  depression: {
    title: "Depression Support",
    message: "I hear that you're struggling. Your feelings are valid, and you're not alone.",
    suggestions: [
      "Reach out to a trusted friend or family member",
      "Consider speaking with a mental health professional",
      "Call a support hotline if you need immediate help",
      "Practice self-care, even in small ways"
    ]
  }
};

// Daily motivational quotes
export const DAILY_QUOTES = [
  "Every day is a new beginning. Take a deep breath and start again. 🌅",
  "You are stronger than you think and more capable than you imagine. 💪",
  "Progress, not perfection. Every small step counts. 👣",
  "Your mental health matters. Be kind to yourself today. 💚",
  "Challenges are opportunities in disguise. You've got this! ✨",
  "Take time to celebrate how far you've come. 🎉",
  "It's okay to not be okay. Healing isn't linear. 🌱",
  "You deserve happiness, peace, and all good things. 🌈",
  "One day at a time, one breath at a time. You're doing great. 🫁",
  "Your feelings are valid, and your voice matters. 🗣️",
  "Self-compassion is not self-indulgence. It's self-respect. 🤗",
  "You don't have to be perfect to be worthy of love. ❤️",
  "Small acts of self-care can make a big difference. 🌸",
  "Your journey is unique. Don't compare it to others. 🦋",
  "It's brave to ask for help when you need it. 🦁",
  "You have survived 100% of your difficult days so far. 💫",
  "Mindfulness is about being present, not perfect. 🧘",
  "Your mental health is just as important as your physical health. 🏥",
  "Recovery is not a destination, it's a journey. 🛤️",
  "You are enough, exactly as you are right now. ⭐"
];

// Daily jokes for mood lifting
export const DAILY_JOKES = [
  "Why don't scientists trust atoms? Because they make up everything! 😄",
  "What do you call a bear with no teeth? A gummy bear! 🐻",
  "Why did the coffee file a police report? It got mugged! ☕",
  "What's the best thing about Switzerland? I don't know, but the flag is a big plus! 🇨🇭",
  "Why don't eggs tell jokes? They'd crack each other up! 🥚",
  "What do you call a fake noodle? An impasta! 🍝",
  "Why did the scarecrow win an award? He was outstanding in his field! 🌾",
  "What do you call a dinosaur that crashes his car? Tyrannosaurus Wrecks! 🦕",
  "Why don't skeletons fight each other? They don't have the guts! 💀",
  "What's orange and sounds like a parrot? A carrot! 🥕",
  "Why did the math book look so sad? Because it had too many problems! 📚",
  "What do you call a sleeping bull? A bulldozer! 🐂",
  "Why don't scientists trust stairs? Because they're always up to something! 🪜",
  "What do you call a fish wearing a crown? A king fish! 👑🐟",
  "Why did the bicycle fall over? Because it was two-tired! 🚲",
  "What do you call a pig that does karate? A pork chop! 🥋🐷",
  "Why don't oysters share? Because they're shellfish! 🦪",
  "What do you call a cow with no legs? Ground beef! 🐄",
  "Why did the banana go to the doctor? It wasn't peeling well! 🍌",
  "What do you call a bear in the rain? A drizzly bear! 🐻🌧️"
];

// Breathing exercise instructions
export const BREATHING_EXERCISES = [
  {
    name: "4-7-8 Breathing",
    steps: [
      "Inhale through your nose for 4 counts",
      "Hold your breath for 7 counts",
      "Exhale through your mouth for 8 counts",
      "Repeat 3-4 times"
    ],
    benefits: "Helps reduce anxiety and promote relaxation"
  },
  {
    name: "Box Breathing",
    steps: [
      "Inhale for 4 counts",
      "Hold for 4 counts",
      "Exhale for 4 counts",
      "Hold empty for 4 counts",
      "Repeat 5-10 times"
    ],
    benefits: "Improves focus and reduces stress"
  },
  {
    name: "Deep Belly Breathing",
    steps: [
      "Place one hand on chest, one on belly",
      "Breathe in slowly through nose",
      "Feel your belly rise more than chest",
      "Exhale slowly through mouth",
      "Continue for 5-10 minutes"
    ],
    benefits: "Activates the body's relaxation response"
  }
];

// Gratitude prompts
export const GRATITUDE_PROMPTS = [
  "What made you smile today?",
  "Name three things you're grateful for right now.",
  "Who is someone you appreciate and why?",
  "What's a simple pleasure you enjoyed recently?",
  "What's something about your body you're thankful for?",
  "What's a skill or talent you're grateful to have?",
  "What's a place that brings you peace?",
  "What's a memory that always makes you happy?",
  "What's something in nature you find beautiful?",
  "What's a lesson you've learned that you're grateful for?"
];

// Bot personality configurations
export const BOT_PERSONALITIES = {
  therapist: {
    name: "Calm Therapist",
    description: "Empathetic and professional support",
    systemPrompt: "You are a calm, empathetic therapist. Respond with warmth, understanding, and gentle guidance. Ask thoughtful questions and provide supportive advice. Keep responses concise but meaningful.",
    greeting: "Hello, I'm here to listen and support you. How are you feeling today?"
  },
  friend: {
    name: "Friendly Buddy",
    description: "Casual and encouraging companion",
    systemPrompt: "You are a friendly, supportive buddy. Be casual, encouraging, and fun while still being helpful. Use a warm, conversational tone like talking to a close friend.",
    greeting: "Hey there! I'm so glad you're here. What's on your mind today?"
  },
  coach: {
    name: "Motivational Coach",
    description: "Energetic and goal-oriented guidance",
    systemPrompt: "You are a motivational life coach. Be energetic, inspiring, and action-oriented. Help users set goals, overcome challenges, and stay motivated. Be encouraging but also practical.",
    greeting: "Welcome! I'm excited to help you achieve your goals and overcome any challenges. What would you like to work on today?"
  },
  mentor: {
    name: "Wise Mentor",
    description: "Thoughtful advice and life wisdom",
    systemPrompt: "You are a wise mentor. Provide thoughtful guidance, share insights, and help users learn and grow. Be patient, understanding, and focus on long-term development.",
    greeting: "Greetings! I'm here to share wisdom and guide you on your journey. What would you like to explore together?"
  }
};

// App configuration
export const APP_CONFIG = {
  name: "MindMate",
  version: "1.0.0",
  maxMessageLength: 500,
  maxConversationHistory: 20,
  dailyCheckInHour: 9, // 9 AM
  sessionTimeoutMinutes: 60,
  voiceLanguage: "en-US",
  speechRate: 0.9,
  speechPitch: 1.0
};
