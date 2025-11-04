# MindMate - AI Mental Health Companion

A cross-platform mobile app built with React Native and Expo that provides AI-powered mental health support, mood tracking, and wellness features.

## 🚨 Crisis Alert System

**IMPORTANT**: MindMate includes an automatic crisis alert system that sends emails to `calvinnate6@gmail.com` when users show signs of extreme depression, self-harm, or danger to themselves or others.

**How it works:**
- Detects crisis keywords in user messages
- Immediately sends email alert with user information
- Provides emergency resources to the user
- Includes conversation context for proper intervention

**Setup**: See [CRISIS_ALERT_SETUP.md](CRISIS_ALERT_SETUP.md) for configuration.

## Features

### 🧠 Core Features
- **AI Chatbot**: Personalized mental health support with customizable personality
- **Authentication**: Email/password and Apple Sign-In support
- **Mood Tracking**: Daily mood entries with analytics
- **Voice Features**: Text-to-speech and voice-to-text capabilities
- **Crisis Support**: Emergency resources and safety guardrails
- **Themes**: Light and dark mode support

### 🎯 Mental Health Features
- **Daily Check-ins**: Automated wellness prompts
- **Quick Actions**: Pre-defined support messages
- **Motivational Content**: Daily quotes, jokes, and calming phrases
- **Mood History**: Track emotional patterns over time
- **Crisis Detection**: Automatic detection of concerning messages

### 🎨 UI/UX Features
- **Modern Design**: Clean, Twitter-inspired interface
- **Responsive**: Optimized for both iOS and Android
- **Accessibility**: Voice features and haptic feedback
- **Customization**: Personalized chatbot name and personality

## Installation & Setup

### Quick Start

For a quick setup guide, see [QUICKSTART.md](QUICKSTART.md).

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) - optional
- Android Studio (for Android development) - optional

### 1. Install Dependencies

```bash
# Install project dependencies
npm install

# Install Expo CLI globally (if not already installed)
npm install -g @expo/cli
```

### 2. Firebase Setup

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project named "MindMate"
   - Enable Authentication and Firestore Database

2. **Configure Authentication**:
   - Go to Authentication > Sign-in method
   - Enable Email/Password authentication
   - Enable Apple Sign-In (for iOS)

3. **Configure Firestore**:
   - Go to Firestore Database
   - Create database in production mode
   - Set up security rules (see below)

4. **Get Firebase Config**:
   - Go to Project Settings > General
   - Add a new web app
   - Copy the Firebase config object

5. **Update Firebase Config**:
   - Open `src/config/firebase.js`
   - Replace the placeholder values with your Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### 3. OpenAI API Setup

1. **Get OpenAI API Key**:
   - Go to [OpenAI Platform](https://platform.openai.com/)
   - Create an account and get an API key
   - Add credits to your account

2. **Update AI Service**:
   - Open `src/services/ai.js`
   - Replace `YOUR_OPENAI_API_KEY_HERE` with your actual API key

### 4. Firestore Security Rules

Add these rules to your Firestore database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Messages are user-specific
    match /messages/{messageId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Mood entries are user-specific
    match /moodEntries/{entryId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Daily check-ins are user-specific
    match /dailyCheckIns/{checkInId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
  }
}
```

### 5. Run the Application

```bash
# Start the development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web (for testing)
npm run web
```

## Project Structure

```
MindMate/
├── web/                    # Web application (React + Vite)
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── store/          # Zustand state management
│   │   └── config/         # Configuration files
│   ├── package.json
│   ├── vite.config.ts
│   └── env.example         # Environment variables template
├── src/                    # Mobile app source (React Native)
│   ├── components/         # Reusable UI components
│   ├── config/             # Configuration files
│   ├── contexts/           # React Context providers
│   ├── screens/            # App screens
│   └── services/           # Business logic
├── App.js                  # Main app component
├── package.json
├── app.json                # Expo configuration
├── DEPLOYMENT.md           # Deployment guide
├── PRODUCTION_CHECKLIST.md # Production readiness checklist
├── QUICKSTART.md           # Quick start guide
└── README.md               # This file
```

## Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Get started in 5 minutes
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Production deployment guide
- **[PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md)** - Pre-launch checklist
- **[web/README.md](web/README.md)** - Web app specific documentation

## Key Features Implementation

### AI Integration
- **OpenAI GPT-4o-mini**: For intelligent responses
- **Streaming Responses**: Real-time message generation
- **Crisis Detection**: Automatic safety checks
- **Personality Customization**: Multiple AI personalities

### Voice Features
- **Text-to-Speech**: Using Expo Speech API
- **Voice Input**: Speech-to-text capabilities
- **Haptic Feedback**: Enhanced user experience

### Data Management
- **Firestore**: Real-time database for messages and user data
- **Offline Support**: AsyncStorage for local persistence
- **Security**: User-specific data access rules

### UI/UX
- **React Native Paper**: Material Design components
- **Theme System**: Light/dark mode with system preference
- **Responsive Design**: Optimized for all screen sizes
- **Accessibility**: Voice and haptic feedback support

## Customization

### Chatbot Personalities
- **Calm Therapist**: Professional and empathetic
- **Friendly Buddy**: Casual and supportive
- **Motivational Coach**: Encouraging and inspiring
- **Mindful Guide**: Peaceful and meditative

### Themes
- **Light Mode**: Clean, bright interface
- **Dark Mode**: Easy on the eyes
- **Automatic**: Follows system preference

### Voice Settings
- **Text-to-Speech**: Enable/disable AI voice responses
- **Voice Input**: Enable/disable speech-to-text
- **Voice Selection**: Multiple voice options

## Safety Features

### Crisis Detection
- Automatic detection of concerning messages
- Emergency resource display
- Crisis hotline integration
- Safety guardrails for harmful content

### Privacy
- **Data Encryption**: All data encrypted in transit
- **User Control**: Delete all data option
- **Local Storage**: Sensitive data stored locally
- **No Data Sharing**: User data never shared with third parties

## Troubleshooting

### Common Issues

1. **Firebase Connection Issues**:
   - Verify Firebase config is correct
   - Check internet connection
   - Ensure Firestore rules are properly set

2. **OpenAI API Errors**:
   - Verify API key is correct
   - Check API quota and billing
   - Ensure network connectivity

3. **Voice Features Not Working**:
   - Check device permissions
   - Verify microphone access
   - Test on physical device (not simulator)

4. **Build Issues**:
   - Clear Expo cache: `expo r -c`
   - Delete node_modules and reinstall
   - Check for conflicting dependencies

### Development Tips

1. **Testing on Device**:
   - Use Expo Go app for quick testing
   - Test voice features on physical device
   - Verify push notifications work

2. **Debugging**:
   - Use React Native Debugger
   - Check Expo logs: `expo logs`
   - Monitor Firebase console

3. **Performance**:
   - Optimize images and assets
   - Use lazy loading for screens
   - Monitor memory usage

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the troubleshooting section

## Disclaimer

This app is for informational and supportive purposes only. It is not a replacement for professional mental health care. If you're experiencing a mental health crisis, please contact emergency services or a mental health professional immediately.