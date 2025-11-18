import { create } from 'zustand';
import { collection, addDoc, query, orderBy, onSnapshot, Timestamp, limit, getDocs, doc, setDoc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { aiService } from '../config/ai';
import { useAuthStore } from './authStore';
import { useConversationStore } from './conversationStore';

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
  currentMood: string | null;
  currentMoodNotes: string | null;
  sendMessage: (message: string, userId: string) => Promise<void>;
  loadMessages: (userId: string, conversationId: string) => void;
  loadRecentMessages: (userId: string) => Promise<void>;
  setCurrentConversation: (conversationId: string | null) => void;
  clearMessages: () => void;
  setTyping: (typing: boolean) => void;
  setCurrentMood: (mood: string | null, notes?: string | null) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  currentConversationId: null,
  isTyping: false,
  isLoading: false,
  currentMood: null,
  currentMoodNotes: null,

  sendMessage: async (message: string, userId: string) => {
    const { messages, currentConversationId } = get();
    // Ensure we have a conversation under users/{uid}/conversations
    let conversationId = currentConversationId || null;
    try {
      if (!conversationId) {
        // Create a new conversation document with first message as title snippet
        const conversationsRef = collection(db, 'users', userId, 'conversations');
        const title = message.length > 50 ? `${message.substring(0, 50)}...` : message || 'New Conversation';
        const conversationDoc = doc(conversationsRef);
        await setDoc(conversationDoc, {
          title,
          lastMessage: message,
          timestamp: Timestamp.now(),
          messageCount: 0,
          createdAt: Timestamp.now()
        });
        conversationId = conversationDoc.id;
        set({ currentConversationId: conversationId });

        // Keep conversation sidebar/store in sync when a conversation is auto-created
        const conversationStore = useConversationStore.getState();
        conversationStore.selectConversation(conversationId!);
        conversationStore.loadConversations(userId);
      }
    } catch (e) {
      console.error('Error creating conversation:', e);
    }
    
    // If we still don't have a conversation ID, abort sending to keep types safe
    if (!conversationId) {
      console.error('No conversation ID available for message, aborting sendMessage');
      set({ isTyping: false });
      return;
    }
    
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

    // Save user message to Firebase under subcollection
    try {
      await addDoc(collection(db, 'users', userId, 'conversations', conversationId!, 'messages'), {
        ...userMessage,
        timestamp: Timestamp.fromDate(userMessage.timestamp)
      });
      // Update conversation metadata
      await updateDoc(doc(db, 'users', userId, 'conversations', conversationId!), {
        lastMessage: message,
        timestamp: Timestamp.now()
      });
    } catch (error) {
      console.error('Error saving user message:', error);
    }

    // Generate AI response
    try {
      console.log('Starting AI response generation for message:', message);
      const { currentMood, currentMoodNotes } = get();
      
      // Get user profile from auth store
      const authState = useAuthStore.getState();
      const userProfileData = authState.userProfile;
      
      // Create user profile with current mood and personality from settings
      const userProfile = {
        currentMood,
        currentMoodNotes,
        personality: userProfileData?.chatbotPersonality || 'calm therapist',
        chatbotName: userProfileData?.chatbotName || 'MindMate'
      };
      
      const response = await aiService.generateStreamingResponse(
        message,
        userProfile,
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
      if (finalMessage && !finalMessage.isUser && response) {
        try {
          await addDoc(collection(db, 'users', userId, 'conversations', conversationId!, 'messages'), {
            ...finalMessage,
            timestamp: Timestamp.fromDate(finalMessage.timestamp),
            isCrisis: response.isCrisis || false,
            alertSent: response.alertSent || false
          });
          // Increment messageCount and update lastMessage
          const convRef = doc(db, 'users', userId, 'conversations', conversationId!);
          const convSnap = await getDoc(convRef);
          const currentCount = convSnap.exists() ? (convSnap.data().messageCount || 0) : 0;
          await updateDoc(convRef, {
            lastMessage: finalMessage.message,
            messageCount: currentCount + 1,
            timestamp: Timestamp.now()
          });
        } catch (error) {
          console.error('Error saving AI message:', error);
        }
      }

      if (response?.isCrisis) {
        // Handle crisis response (alert sent silently in background - user should NOT know)
        console.warn('Crisis detected in message');
        if (response.alertSent) {
          console.log('Crisis alert email sent to support team (silently)');
        }
      }

    } catch (error) {
      console.error('Error generating AI response:', error);
      set({ isTyping: false });
      
      // Extract error message
      let errorMessage = "I'm sorry, I'm having trouble responding right now. Please try again.";
      
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          name: error.name,
          stack: error.stack
        });
        
        // Check for specific API errors
        if (error.message.includes('API key') || error.message.includes('Authentication failed') || error.message.includes('401') || error.message.includes('403')) {
          errorMessage = "Authentication failed. Please check your Google AI API key. Make sure it's valid and the Gemini API is enabled in your Google Cloud project.";
        } else if (error.message.includes('rate limit')) {
          errorMessage = "Too many requests. Please wait a moment and try again.";
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = "Network error. Please check your internet connection.";
        }
      }
      
      // Add error message to chat
      const errorMsg: Message = {
        id: Date.now().toString(),
        message: errorMessage,
        isUser: false,
        timestamp: new Date(),
        conversationId,
        userId
      };
      set({ messages: [...get().messages, errorMsg] });
    } finally {
      set({ isTyping: false });
    }
  },

  loadMessages: (userId: string, conversationId: string) => {
    set({ isLoading: true });
    
    const messagesRef = collection(db, 'users', userId, 'conversations', conversationId, 'messages');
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
        })) as Message[];
      
      set({ 
        messages: loadedMessages, 
        isLoading: false,
        currentConversationId: conversationId
      });
    }, (error) => {
      console.error('Error loading messages:', error);
      set({ isLoading: false });
    });

    return unsubscribe;
  },

  loadRecentMessages: async (userId: string) => {
    set({ isLoading: true });
    
    try {
      // If a conversation is already selected, load it; else pick the latest
      let conversationId = get().currentConversationId;
      if (!conversationId) {
        const convsRef = collection(db, 'users', userId, 'conversations');
        const convQuery = query(convsRef, orderBy('timestamp', 'desc'), limit(1));
        const convSnap = await getDocs(convQuery);
        if (!convSnap.empty) {
          conversationId = convSnap.docs[0].id;
          set({ currentConversationId: conversationId });

          // Also update the conversation store so the last chat is selected in the sidebar
          const conversationStore = useConversationStore.getState();
          conversationStore.selectConversation(conversationId);
        }
      }

      if (!conversationId) {
        set({ messages: [], isLoading: false });
        return;
      }

      const msgsRef = collection(db, 'users', userId, 'conversations', conversationId, 'messages');
      const q = query(msgsRef, orderBy('timestamp', 'asc'));
      const snapshot = await getDocs(q);
      const loadedMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date()
      })) as Message[];
      
      set({ 
        messages: loadedMessages,
        currentConversationId: conversationId,
        isLoading: false
      });
    } catch (error) {
      console.error('Error loading recent messages:', error);
      set({ isLoading: false });
    }
  },

  setCurrentConversation: (conversationId: string | null) => {
    set({ currentConversationId: conversationId });
  },

  clearMessages: () => {
    set({ messages: [], currentConversationId: null });
  },

  setTyping: (typing: boolean) => {
    set({ isTyping: typing });
  },

  setCurrentMood: (mood: string | null, notes: string | null = null) => {
    set({ currentMood: mood, currentMoodNotes: notes });
  }
}));
