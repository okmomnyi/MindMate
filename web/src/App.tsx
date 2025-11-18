import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';
import { useEffect } from 'react';

// Pages
import OnboardingPage from './pages/OnboardingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ChatPage from './pages/ChatPage';
import SettingsPage from './pages/SettingsPage';
import LoadingPage from './pages/LoadingPage';
import ConfigMissingPage from './pages/ConfigMissingPage';

// Check if Firebase config is missing
const firebaseConfigMissing = !import.meta.env.VITE_FIREBASE_API_KEY || 
                               import.meta.env.VITE_FIREBASE_API_KEY === 'MISSING_CONFIG';

console.log('MindMate App Loading...');
console.log('Firebase Config Missing:', firebaseConfigMissing);
console.log('Firebase API Key:', import.meta.env.VITE_FIREBASE_API_KEY ? 'Present' : 'Missing');

function App() {
  console.log('Loading main app...');
  const { user, loading } = useAuthStore();
  const { isDarkMode, isAutomatic } = useThemeStore();

  // Initialize theme
  useEffect(() => {
    if (isAutomatic) {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemPrefersDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } else {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [isDarkMode, isAutomatic]);

  // Show config page if environment variables are missing
  if (firebaseConfigMissing) {
    console.log('Showing ConfigMissingPage');
    return <ConfigMissingPage />;
  }

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <Routes>
          {user ? (
            // Authenticated routes
            <>
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/chat" replace />} />
            </>
          ) : (
            // Unauthenticated routes
            <>
              <Route path="/" element={<OnboardingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}
        </Routes>
      </Router>
      
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: isDarkMode ? '#1f2937' : '#ffffff',
            color: isDarkMode ? '#f9fafb' : '#111827',
            border: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb',
          },
        }}
      />
    </div>
  );
}

export default App;



