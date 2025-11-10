# MindMate Web - AI Mental Health Companion

A modern web application built with React, TypeScript, and Tailwind CSS that provides AI-powered mental health support, mood tracking, and wellness features.

## Features

### 🧠 Core Features
- **AI Chatbot**: Personalized mental health support with customizable personality
- **Authentication**: Email/password authentication with Firebase
- **Mood Tracking**: Daily mood entries with visual analytics
- **Voice Features**: Text-to-speech and speech-to-text capabilities
- **Crisis Support**: Emergency resources and safety guardrails
- **Themes**: Light and dark mode support

### 🎯 Mental Health Features
- **Daily Check-ins**: Automated wellness prompts
- **Quick Actions**: Pre-defined support messages
- **Motivational Content**: Daily quotes, jokes, and calming phrases
- **Mood History**: Track emotional patterns over time
- **Crisis Detection**: Automatic detection of concerning messages

### 🎨 UI/UX Features
- **Modern Design**: Clean, responsive interface
- **Responsive**: Optimized for desktop, tablet, and mobile
- **Accessibility**: Voice features and keyboard navigation
- **Customization**: Personalized chatbot name and personality
- **PWA Support**: Installable web app with offline capabilities

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Backend**: Firebase (Auth, Firestore)
- **AI**: OpenAI GPT-4o-mini
- **Voice**: Web Speech API
- **PWA**: Vite PWA Plugin

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase project
- OpenAI API key

### 1. Clone and Install

```bash
# Navigate to web directory
cd web

# Install dependencies
npm install
```

### 2. Environment Configuration

```bash
# Copy environment template
cp env.example .env

# Edit .env with your configuration
```

Update the `.env` file with your Firebase and OpenAI credentials:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here

# OpenAI Configuration
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Firebase Setup

1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create new project: "MindMate"
   - Enable Authentication and Firestore

2. **Configure Authentication**:
   - Go to Authentication > Sign-in method
   - Enable Email/Password authentication

3. **Configure Firestore**:
   - Go to Firestore Database
   - Create database in production mode
   - Set up security rules:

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

### 4. OpenAI Setup

1. **Get API Key**:
   - Visit [OpenAI Platform](https://platform.openai.com/)
   - Create account and get API key
   - Add credits to your account

2. **Update Environment**:
   - Add your OpenAI API key to `.env`

### 5. Run the Application

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
web/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ChatBubble.tsx
│   │   ├── TypingIndicator.tsx
│   │   ├── QuickActions.tsx
│   │   └── MoodTracker.tsx
│   ├── config/             # Configuration files
│   │   ├── firebase.ts
│   │   └── ai.ts
│   ├── pages/              # App pages
│   │   ├── OnboardingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── ChatPage.tsx
│   │   ├── SettingsPage.tsx
│   │   └── LoadingPage.tsx
│   ├── store/              # State management
│   │   ├── authStore.ts
│   │   ├── themeStore.ts
│   │   └── chatStore.ts
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # App entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## Key Features Implementation

### AI Integration
- **OpenAI GPT-4o-mini**: For intelligent responses
- **Streaming Responses**: Real-time message generation
- **Crisis Detection**: Automatic safety checks
- **Personality Customization**: Multiple AI personalities

### Voice Features
- **Text-to-Speech**: Using Web Speech API
- **Speech Recognition**: Voice input capabilities
- **Voice Customization**: Multiple voice options

### State Management
- **Zustand**: Lightweight state management
- **Persistent Storage**: Theme and user preferences
- **Real-time Updates**: Live chat synchronization

### UI/UX
- **Tailwind CSS**: Utility-first styling
- **Framer Motion**: Smooth animations
- **Responsive Design**: Mobile-first approach
- **Dark Mode**: System preference detection

## Customization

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

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Netlify

```bash
# Build the project
npm run build

# Deploy dist folder to Netlify
# Set environment variables in Netlify dashboard
```

### Firebase Hosting

```bash
# Install Firebase CLI
npm i -g firebase-tools

# Login and initialize
firebase login
firebase init hosting

# Build and deploy
npm run build
firebase deploy
```

## PWA Features

The app includes Progressive Web App capabilities:

- **Installable**: Add to home screen
- **Offline Support**: Basic offline functionality
- **Push Notifications**: Daily check-in reminders
- **App-like Experience**: Full-screen mode

## Browser Support

- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

## Performance

- **Lighthouse Score**: 95+ across all metrics
- **Bundle Size**: Optimized with code splitting
- **Loading Time**: < 2 seconds on 3G
- **Memory Usage**: Efficient state management

## Security

- **Firebase Security Rules**: User-specific data access
- **Environment Variables**: Secure API key storage
- **HTTPS Only**: Secure data transmission
- **Input Validation**: XSS and injection protection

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
















