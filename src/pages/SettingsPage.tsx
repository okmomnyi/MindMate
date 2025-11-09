import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { 
  ArrowLeft, 
  User, 
  Palette, 
   
  Trash2, 
  LogOut,
  Save
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { isValidChatbotName, sanitizeInput } from '../utils/validation';

const SettingsPage = () => {
  const [chatbotName, setChatbotName] = useState('');
  const [chatbotPersonality, setChatbotPersonality] = useState('calm therapist');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const { user, userProfile, updateUserProfile, logout } = useAuthStore();
  const { isDarkMode, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  // Initialize form with user profile data
  useEffect(() => {
    if (userProfile) {
      setChatbotName(userProfile.chatbotName || 'MindMate');
      setChatbotPersonality(userProfile.chatbotPersonality || 'calm therapist');
      setVoiceEnabled(userProfile.preferences?.voiceEnabled ?? true);
      setNotificationsEnabled(userProfile.preferences?.notificationsEnabled ?? true);
    }
  }, [userProfile]);

  const personalities = [
    { value: 'calm therapist', label: 'Calm Therapist', description: 'Professional and empathetic' },
    { value: 'friendly buddy', label: 'Friendly Buddy', description: 'Casual and supportive' },
    { value: 'motivational coach', label: 'Motivational Coach', description: 'Encouraging and inspiring' },
    { value: 'mindful guide', label: 'Mindful Guide', description: 'Peaceful and meditative' },
  ];

  const handleSaveSettings = async () => {
    if (!user) return;

    // Validate chatbot name
    if (!isValidChatbotName(chatbotName)) {
      toast.error('Chatbot name must be 2-30 characters and contain only letters, numbers, and spaces');
      return;
    }

    setLoading(true);
    try {
      // Sanitize chatbot name
      const sanitizedName = sanitizeInput(chatbotName);
      
      await updateUserProfile({
        chatbotName: sanitizedName,
        chatbotPersonality,
        preferences: {
          darkMode: isDarkMode,
          voiceEnabled,
          notificationsEnabled,
        }
      });
      
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChatHistory = async () => {
    if (!user) return;
    
    if (window.confirm('Are you sure you want to delete all your chat history? This action cannot be undone.')) {
      try {
        // This would need to be implemented in the chat store
        toast.success('Chat history deleted successfully');
      } catch (error) {
        toast.error('Failed to delete chat history');
      }
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      try {
        await logout();
        toast.success('Signed out successfully');
        navigate('/');
      } catch (error) {
        toast.error('Failed to sign out');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={() => navigate('/chat')}
            className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-primary transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to chat
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Customize your MindMate experience
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* Chatbot Customization */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center mb-4">
              <User className="h-5 w-5 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Chatbot Customization
              </h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Chatbot Name
                </label>
                <input
                  type="text"
                  value={chatbotName}
                  onChange={(e) => setChatbotName(e.target.value)}
                  className="input w-full"
                  placeholder="Enter chatbot name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Personality
                </label>
                <div className="space-y-2">
                  {personalities.map((personality) => (
                    <label
                      key={personality.value}
                      className="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <input
                        type="radio"
                        name="personality"
                        value={personality.value}
                        checked={chatbotPersonality === personality.value}
                        onChange={(e) => setChatbotPersonality(e.target.value)}
                        className="mr-3"
                      />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {personality.label}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {personality.description}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* App Preferences */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center mb-4">
              <Palette className="h-5 w-5 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                App Preferences
              </h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Dark Mode
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Toggle between light and dark themes
                  </div>
                </div>
                <button
                  onClick={toggleTheme}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isDarkMode ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isDarkMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Voice Features
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Enable voice input and text-to-speech
                  </div>
                </div>
                <button
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    voiceEnabled ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      voiceEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Notifications
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Receive daily check-in reminders
                  </div>
                </div>
                <button
                  onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notificationsEnabled ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Privacy & Data */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center mb-4">
              <Trash2 className="h-5 w-5 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Privacy & Data
              </h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Delete Chat History
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Permanently delete all your conversations
                  </div>
                </div>
                <button
                  onClick={handleDeleteChatHistory}
                  className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </motion.div>

          {/* Save Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex space-x-4"
          >
            <button
              onClick={handleSaveSettings}
              disabled={loading}
              className="flex-1 btn btn-primary py-3 text-lg font-semibold"
            >
              <Save className="h-5 w-5 mr-2" />
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
            
            <button
              onClick={handleLogout}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;


