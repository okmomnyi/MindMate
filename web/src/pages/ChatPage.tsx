import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { useConversationStore } from '../store/conversationStore';
import { collection, query, orderBy, limit, getDocs, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  Send, 
  Mic, 
  MicOff, 
  Settings, 
  Heart, 
  
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import ChatBubble from '../components/ChatBubble';
import ChatSidebar from '../components/ChatSidebar';
import TypingIndicator from '../components/TypingIndicator';
import QuickActions from '../components/QuickActions';
import MoodTracker from '../components/MoodTracker';
import { isValidMessageLength, sanitizeMessage } from '../utils/validation';
// Voice features will be implemented using Web Speech API directly

const welcomeMessages = [
  {
    title: "How are you feeling today?",
    subtitle: "I'm here to listen and support you. Share what's on your mind, and let's work through it together."
  },
  {
    title: "What's on your mind?",
    subtitle: "Take a moment for yourself. I'm here to help you process your thoughts and feelings."
  },
  {
    title: "Welcome back!",
    subtitle: "How has your day been? I'm here whenever you need someone to talk to."
  },
  {
    title: "I'm here for you",
    subtitle: "Whatever you're going through, you don't have to face it alone. Let's talk about it."
  },
  {
    title: "Let's check in",
    subtitle: "How are things going? Share anything that's been on your heart or mind lately."
  }
];

const ChatPage = () => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showMoodTracker, setShowMoodTracker] = useState(false);
  const [welcomeMessage] = useState(() => 
    welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)]
  );

  
  const { user, userProfile, logout } = useAuthStore();
  const { messages, isTyping, sendMessage, loadRecentMessages, loadMessages, clearMessages, setCurrentConversation } = useChatStore();
  const { 
    conversations, 
    loadConversations, 
    createConversation, 
    selectConversation,
    deleteConversation,
    currentConversationId: selectedConversationId
  } = useConversationStore();
  const navigate = useNavigate();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Voice features using Web Speech API
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);

  const { setCurrentMood } = useChatStore();

  const loadRecentMood = useCallback(async () => {
    if (!user) return;
    
    try {
      const moodEntriesRef = collection(db, 'moodEntries');
      const q = query(
        moodEntriesRef,
        where('userId', '==', user.uid),
        orderBy('timestamp', 'desc'),
        limit(1)
      );
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const recentMood = snapshot.docs[0].data();
        setCurrentMood(recentMood.mood, recentMood.notes || null);
      }
    } catch (error) {
      console.error('Error loading recent mood:', error);
      // Silently fail - not critical
    }
  }, [user, setCurrentMood]);

  useEffect(() => {
    if (user) {
      // Load conversations and most recent conversation
      loadConversations(user.uid);
      loadRecentMessages(user.uid);
      loadRecentMood();
    }
  }, [user, loadConversations, loadRecentMessages, loadRecentMood]);

  // Handle conversation selection
  const handleSelectConversation = async (conversationId: string) => {
    if (!user) return;
    selectConversation(conversationId);
    // Load messages for this conversation
    setCurrentConversation(conversationId);
    clearMessages();
    await loadMessages(user.uid, conversationId);
  };

  // Handle new conversation
  const handleNewConversation = async () => {
    if (!user) return;
    try {
      const conversationId = await createConversation(user.uid);
      clearMessages();
      setCurrentConversation(conversationId);
      selectConversation(conversationId);
      toast.success('New conversation started!');
    } catch (error) {
      toast.error('Failed to create new conversation');
    }
  };

  // Handle delete conversation
  const handleDeleteConversation = async (conversationId: string) => {
    try {
      await deleteConversation(conversationId);
      if (selectedConversationId === conversationId) {
        clearMessages();
      }
      toast.success('Conversation deleted');
    } catch (error) {
      toast.error('Failed to delete conversation');
    }
  };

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
    
    // Validate message length (max 5000 characters)
    if (!isValidMessageLength(message, 5000)) {
      toast.error('Message is too long. Please keep it under 5000 characters.');
      return;
    }
    
    // Sanitize message to prevent XSS
    const sanitizedMessage = sanitizeMessage(message);
    
    setInputText('');
    
    try {
      await sendMessage(sanitizedMessage, user.uid);
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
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


  if (!user) {
    navigate('/');
    return null;
  }

  // Convert conversations for sidebar
  const sidebarChats = conversations.map(conv => ({
    id: conv.id,
    title: conv.title,
    lastMessage: conv.lastMessage,
    timestamp: conv.timestamp,
    messageCount: conv.messageCount
  }));

  return (
    <div className="h-screen flex bg-white dark:bg-gray-900">
      {/* Sidebar */}
      <ChatSidebar
        chats={sidebarChats}
        currentChatId={selectedConversationId}
        onSelectChat={handleSelectConversation}
        onNewChat={handleNewConversation}
        onDeleteChat={handleDeleteConversation}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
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
        {messages.length === 0 && !isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center h-full text-center px-6"
          >
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
              {welcomeMessage.title}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-md">
              {welcomeMessage.subtitle}
            </p>
          </motion.div>
        )}
        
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
    {/* Close outer container */}
    </div>
  );
};

export default ChatPage;
