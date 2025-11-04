import { create } from 'zustand';
import { collection, addDoc, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { aiService } from '../config/ai';
import { useAuthStore } from './authStore';

interface Message {
  id: string;
  message: string;
  isUser: boolean;
  timestamp: Date;
  conversationId: string;
  userId: string;
}

interface ChatState {
  messages: Message[];
  currentConversationId: string | null;
  isTyping: boolean;
  isLoading: boolean;
  sendMessage: (message: string, userId: string) => Promise<void>;
  loadMessages: (userId: string, conversationId: string) => void;
  clearMessages: () => void;
  setTyping: (typing: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  currentConversationId: null,
  isTyping: false,
  isLoading: false,

  sendMessage: async (message: string, userId: string) => {
    const { messages, currentConversationId } = get();
    const conversationId = currentConversationId || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Get user info from auth store for crisis alerts
    const authState = useAuthStore.getState();
    const userEmail = authState.user?.email || null;
    const userName = authState.user?.displayName || null;
    
    // Set user info in AI service for crisis alerts
    aiService.setUserInfo(userId, userEmail, userName);
    
    // Add user message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      message,
      isUser: true,
      timestamp: new Date(),
      conversationId,
      userId
    };

    set({ 
      messages: [...messages, userMessage],
      currentConversationId: conversationId,
      isTyping: true 
    });

    // Save user message to Firebase
    try {
      await addDoc(collection(db, 'messages'), {
        ...userMessage,
        timestamp: Timestamp.fromDate(userMessage.timestamp)
      });
    } catch (error) {
      console.error('Error saving user message:', error);
    }

    // Generate AI response
    try {
      console.log('Starting AI response generation for message:', message);
      const response = await aiService.generateStreamingResponse(
        message,
        null, // userProfile would be passed here
        messages,
        (token: string) => {
          console.log('Received token:', token);
          set(state => {
            const lastMessage = state.messages[state.messages.length - 1];
            if (lastMessage && !lastMessage.isUser) {
              // Update existing AI message
              return {
                messages: [
                  ...state.messages.slice(0, -1),
                  { ...lastMessage, message: lastMessage.message + token }
                ]
              };
            } else {
              // Create new AI message
              return {
                messages: [
                  ...state.messages,
                  {
                    id: Date.now().toString(),
                    message: token,
                    isUser: false,
                    timestamp: new Date(),
                    conversationId,
                    userId
                  }
                ]
              };
            }
          });
        }
      );

      // Save final AI response to Firebase
      const finalMessage = get().messages[get().messages.length - 1];
      if (finalMessage && !finalMessage.isUser) {
        try {
          await addDoc(collection(db, 'messages'), {
            ...finalMessage,
            timestamp: Timestamp.fromDate(finalMessage.timestamp),
            isCrisis: response.isCrisis,
            alertSent: response.alertSent || false
          });
        } catch (error) {
          console.error('Error saving AI message:', error);
        }
      }

      if (response.isCrisis) {
        // Handle crisis response
        console.warn('Crisis detected in message');
        if (response.alertSent) {
          console.log('Crisis alert email sent to support team');
        }
      }

    } catch (error) {
      console.error('Error generating AI response:', error);
      set({ isTyping: false });
      // Add error message to chat
      const errorMessage: Message = {
        id: Date.now().toString(),
        message: "I'm sorry, I'm having trouble responding right now. Please try again.",
        isUser: false,
        timestamp: new Date(),
        conversationId,
        userId
      };
      set({ messages: [...get().messages, errorMessage] });
    } finally {
      set({ isTyping: false });
    }
  },

  loadMessages: (userId: string, conversationId: string) => {
    set({ isLoading: true });
    
    const messagesRef = collection(db, 'messages');
    const q = query(
      messagesRef,
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedMessages = snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate() || new Date()
        }))
        .filter(msg => msg.conversationId === conversationId && msg.userId === userId) as Message[];
      
      set({ messages: loadedMessages, isLoading: false });
    }, (error) => {
      console.error('Error loading messages:', error);
      set({ isLoading: false });
    });

    return unsubscribe;
  },

  clearMessages: () => {
    set({ messages: [], currentConversationId: null });
  },

  setTyping: (typing: boolean) => {
    set({ isTyping: typing });
  }
}));
