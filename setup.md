# MindMate Setup Guide

This guide will help you set up the MindMate app with all the integrated LLM components from the awesome-llm-apps repository.

## Quick Start

### 1. Install Dependencies

```bash
# Install all required packages
npm install

# Install additional dependencies for voice features
npx expo install expo-speech expo-av expo-haptics
```

### 2. Firebase Configuration

1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create new project: "MindMate"
   - Enable Authentication and Firestore

2. **Update Firebase Config**:
   ```javascript
   // src/config/firebase.js
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY_HERE",
     authDomain: "YOUR_AUTH_DOMAIN_HERE", 
     projectId: "YOUR_PROJECT_ID_HERE",
     storageBucket: "YOUR_STORAGE_BUCKET_HERE",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID_HERE",
     appId: "YOUR_APP_ID_HERE"
   };
   ```

3. **Set up Authentication**:
   - Enable Email/Password
   - Enable Apple Sign-In (iOS only)

4. **Configure Firestore Rules**:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /messages/{messageId} {
         allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
       }
       match /moodEntries/{entryId} {
         allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
       }
       match /dailyCheckIns/{checkInId} {
         allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
       }
     }
   }
   ```

### 3. OpenAI API Setup

1. **Get API Key**:
   - Visit [OpenAI Platform](https://platform.openai.com/)
   - Create account and get API key
   - Add credits to your account

2. **Update AI Service**:
   ```javascript
   // src/services/ai.js
   const OPENAI_API_KEY = 'your-actual-api-key-here';
   ```

### 4. Run the App

```bash
# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android  
npm run android
```

## Integrated LLM Components

### Mental Health Agent Integration

The app integrates concepts from the `ai_mental_wellbeing_agent`:

- **Crisis Detection**: Automatic detection of concerning messages
- **Emergency Resources**: Built-in crisis support resources
- **Mental Health Focus**: Specialized prompts for mental wellness
- **Safety Guardrails**: Content filtering and safety measures

### Streaming Chatbot Integration

From the `streaming_ai_chatbot`:

- **Real-time Responses**: Token-by-token streaming
- **Typing Indicators**: Visual feedback during AI generation
- **Conversation State**: Persistent chat history
- **Error Handling**: Robust error management

### Voice Agent Integration

From the `customer_support_voice_agent`:

- **Text-to-Speech**: AI responses spoken aloud
- **Voice Input**: Speech-to-text capabilities
- **Voice Customization**: Multiple voice options
- **Audio Processing**: High-quality audio generation

## Key Features

### 🧠 **Mental Health Focus**
- Crisis detection and emergency resources
- Mood tracking and daily check-ins
- Mental health-specific AI responses
- Safety guardrails and content filtering

### 🎤 **Voice Features**
- Text-to-speech for AI responses
- Voice input for messages
- Haptic feedback for interactions
- Audio customization options

### 🎨 **Modern UI/UX**
- Twitter-inspired chat interface
- Light/dark theme support
- Responsive design for all devices
- Accessibility features

### 🔒 **Privacy & Security**
- User-specific data storage
- Encrypted data transmission
- Local data persistence
- GDPR-compliant data handling

## Customization Options

### Chatbot Personalities
- **Calm Therapist**: Professional, empathetic responses
- **Friendly Buddy**: Casual, supportive tone
- **Motivational Coach**: Encouraging, inspiring messages
- **Mindful Guide**: Peaceful, meditative approach

### Theme System
- **Light Mode**: Clean, bright interface
- **Dark Mode**: Easy on the eyes
- **Automatic**: Follows system preference
- **Custom Colors**: Personalized color schemes

### Voice Settings
- **Enable/Disable**: Toggle voice features
- **Voice Selection**: Choose from multiple voices
- **Speed Control**: Adjust speech rate
- **Volume Control**: Audio level management

## Advanced Configuration

### OpenAI Model Settings
```javascript
// src/services/ai.js
const OPENAI_CONFIG = {
  model: 'gpt-4o-mini',
  max_tokens: 500,
  temperature: 0.7,
  stream: true
};
```

### Firebase Security Rules
```javascript
// Advanced security rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Rate limiting for messages
    match /messages/{messageId} {
      allow create: if request.auth != null && 
        resource.data.userId == request.auth.uid &&
        request.time > timestamp.date(2024, 1, 1);
    }
  }
}
```

### Voice Configuration
```javascript
// src/services/voice.js
const VOICE_CONFIG = {
  language: 'en-US',
  pitch: 1.0,
  rate: 0.8,
  voice: 'default'
};
```

## Troubleshooting

### Common Issues

1. **Firebase Connection**:
   ```bash
   # Check Firebase config
   # Verify internet connection
   # Check Firestore rules
   ```

2. **OpenAI API Errors**:
   ```bash
   # Verify API key
   # Check billing/quota
   # Test API connectivity
   ```

3. **Voice Features**:
   ```bash
   # Check device permissions
   # Test on physical device
   # Verify microphone access
   ```

4. **Build Issues**:
   ```bash
   # Clear cache: expo r -c
   # Reinstall dependencies
   # Check for conflicts
   ```

### Development Tips

1. **Testing**:
   - Use Expo Go for quick testing
   - Test voice on physical device
   - Verify all features work

2. **Debugging**:
   - Use React Native Debugger
   - Check Expo logs
   - Monitor Firebase console

3. **Performance**:
   - Optimize images
   - Use lazy loading
   - Monitor memory usage

## Production Deployment

### 1. Build for Production
```bash
# iOS
expo build:ios

# Android
expo build:android
```

### 2. App Store Submission
- Follow Apple/Google guidelines
- Test on multiple devices
- Verify all features work
- Submit for review

### 3. Monitoring
- Set up Firebase Analytics
- Monitor crash reports
- Track user engagement
- Monitor API usage

## Support

For issues and questions:
- Check the troubleshooting section
- Review the documentation
- Create GitHub issues
- Contact support team

## License

MIT License - see LICENSE file for details.

## Disclaimer

This app is for informational purposes only. It is not a replacement for professional mental health care. If you're experiencing a mental health crisis, please contact emergency services immediately.