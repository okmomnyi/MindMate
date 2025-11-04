import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { useThemeStore } from '../store/themeStore';
import { aiService } from '../config/ai';
import { 
  Send, 
  Mic, 
  MicOff, 
  Settings, 
  Heart, 
  Volume2, 
  VolumeX,
  MoreVertical,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import ChatBubble from '../components/ChatBubble';
import TypingIndicator from '../components/TypingIndicator';
import QuickActions from '../components/QuickActions';
import MoodTracker from '../components/MoodTracker';
// Voice features will be implemented using Web Speech API directly

const ChatPage = () => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showMoodTracker, setShowMoodTracker] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const { user, userProfile, logout } = useAuthStore();
  const { messages, isTyping, sendMessage, loadConversationHistory } = useChatStore();
  const { isDarkMode } = useThemeStore();
  const navigate = useNavigate();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Voice features using Web Speech API
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (user) {
      // Clear any existing messages first
      clearMessages();
      // Then load conversation history
      loadConversationHistory(user.uid);
    }
  }, [user, loadConversationHistory, clearMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Removed auto-message to prevent unwanted messages

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !user) return;
    
    const message = inputText.trim();
    setInputText('');
    
    try {
      await sendMessage(message, user.uid);
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceInput = () => {
    if (listening) {
      // Stop speech recognition
      setListening(false);
      setIsRecording(false);
    } else {
      // Start speech recognition
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText(transcript);
        };
        
        recognition.onend = () => {
          setListening(false);
          setIsRecording(false);
        };
        
        recognition.start();
        setListening(true);
        setIsRecording(true);
      } else {
        toast.error('Speech recognition not supported in this browser');
      }
    }
  };

  const handleQuickAction = (actionText: string) => {
    setInputText(actionText);
    if (user) {
      sendMessage(actionText, user.uid);
    }
  };

  const handleSpeak = (text: string) => {
    if (speaking) {
      // Stop current speech
      window.speechSynthesis.cancel();
      setSpeaking(false);
    } else {
      // Start speech synthesis
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1.0;
      
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  const testAI = async () => {
    try {
      console.log('Testing AI service...');
      const response = await aiService.generateResponse('Hello, how are you?');
      console.log('AI Response:', response);
      toast.success('AI test completed - check console');
    } catch (error) {
      console.error('AI Test Error:', error);
      toast.error('AI test failed - check console');
    }
  };

  if (!user) {
    navigate('/');
    return null;
  }

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <Heart className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                {userProfile?.chatbotName || 'MindMate'}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Your AI companion
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowMoodTracker(true)}
              className="p-2 text-gray-500 hover:text-primary transition-colors"
              title="Mood Tracker"
            >
              <Heart className="h-5 w-5" />
            </button>
            
            <button
              onClick={() => navigate('/settings')}
              className="p-2 text-gray-500 hover:text-primary transition-colors"
              title="Settings"
            >
              <Settings className="h-5 w-5" />
            </button>
            
            <button
              onClick={testAI}
              className="p-2 text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-200 transition-colors"
              title="Test AI"
            >
              <span className="text-xs">Test AI</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-500 hover:text-red-500 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ChatBubble
                message={message.message}
                isUser={message.isUser}
                timestamp={message.timestamp}
                onSpeak={handleSpeak}
                isSpeaking={speaking}
                voiceEnabled={userProfile?.preferences?.voiceEnabled}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <QuickActions onActionPress={handleQuickAction} />

      {/* Input Area */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              rows={1}
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
          </div>
          
          <button
            onClick={handleVoiceInput}
            className={`p-3 rounded-xl transition-colors ${
              isRecording || listening
                ? 'bg-red-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            title={isRecording ? 'Stop recording' : 'Voice input'}
          >
            {isRecording || listening ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </button>
          
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isTyping}
            className="p-3 bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Send message"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mood Tracker Modal */}
      <MoodTracker
        isOpen={showMoodTracker}
        onClose={() => setShowMoodTracker(false)}
      />
    </div>
  );
};

export default ChatPage;
