import { create } from 'zustand';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  getDocs,
  deleteDoc,
  doc,
  where,
  Timestamp,
  updateDoc,
  onSnapshot,
  limit as firestoreLimit
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
  createdAt: Date;
}

interface ConversationState {
  conversations: Conversation[];
  currentConversationId: string | null;
  isLoading: boolean;
  
  // Actions
  loadConversations: (userId: string) => Promise<void>;
  createConversation: (userId: string, firstMessage?: string) => Promise<string>;
  selectConversation: (conversationId: string) => void;
  deleteConversation: (conversationId: string) => Promise<void>;
  updateConversation: (conversationId: string, updates: Partial<Conversation>) => Promise<void>;
  clearCurrentConversation: () => void;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  currentConversationId: null,
  isLoading: false,

  loadConversations: async (userId: string) => {
    try {
      set({ isLoading: true });
      
      const conversationsRef = collection(db, 'users', userId, 'conversations');
      const q = query(conversationsRef, orderBy('timestamp', 'desc'));
      
      const snapshot = await getDocs(q);
      const conversations: Conversation[] = snapshot.docs.map(doc => ({
        id: doc.id,
        userId,
        title: doc.data().title || 'New Conversation',
        lastMessage: doc.data().lastMessage || '',
        timestamp: doc.data().timestamp?.toDate() || new Date(),
        messageCount: doc.data().messageCount || 0,
        createdAt: doc.data().createdAt?.toDate() || new Date()
      }));
      
      set({ conversations, isLoading: false });
    } catch (error) {
      console.error('Error loading conversations:', error);
      set({ isLoading: false });
    }
  },

  createConversation: async (userId: string, firstMessage?: string) => {
    try {
      const conversationsRef = collection(db, 'users', userId, 'conversations');
      
      // Generate a title from the first message or use default
      const title = firstMessage 
        ? (firstMessage.length > 50 ? firstMessage.substring(0, 50) + '...' : firstMessage)
        : 'New Conversation';
      
      const newConversation = {
        title,
        lastMessage: firstMessage || '',
        timestamp: Timestamp.now(),
        messageCount: firstMessage ? 1 : 0,
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(conversationsRef, newConversation);
      
      const conversation: Conversation = {
        id: docRef.id,
        userId,
        title,
        lastMessage: firstMessage || '',
        timestamp: new Date(),
        messageCount: firstMessage ? 1 : 0,
        createdAt: new Date()
      };
      
      set(state => ({
        conversations: [conversation, ...state.conversations],
        currentConversationId: docRef.id
      }));
      
      return docRef.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  },

  selectConversation: (conversationId: string) => {
    set({ currentConversationId: conversationId });
  },

  deleteConversation: async (conversationId: string) => {
    try {
      const conversation = get().conversations.find(c => c.id === conversationId);
      if (!conversation) return;
      
      // Delete the conversation document
      await deleteDoc(doc(db, 'users', conversation.userId, 'conversations', conversationId));
      
      // Delete all messages in this conversation
      const messagesRef = collection(db, 'users', conversation.userId, 'conversations', conversationId, 'messages');
      const messagesSnapshot = await getDocs(messagesRef);
      
      const deletePromises = messagesSnapshot.docs.map(messageDoc => 
        deleteDoc(doc(db, 'users', conversation.userId, 'conversations', conversationId, 'messages', messageDoc.id))
      );
      
      await Promise.all(deletePromises);
      
      // Update state
      set(state => ({
        conversations: state.conversations.filter(c => c.id !== conversationId),
        currentConversationId: state.currentConversationId === conversationId 
          ? null 
          : state.currentConversationId
      }));
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  },

  updateConversation: async (conversationId: string, updates: Partial<Conversation>) => {
    try {
      const conversation = get().conversations.find(c => c.id === conversationId);
      if (!conversation) return;
      
      const conversationRef = doc(db, 'users', conversation.userId, 'conversations', conversationId);
      
      const firestoreUpdates: any = {};
      if (updates.title !== undefined) firestoreUpdates.title = updates.title;
      if (updates.lastMessage !== undefined) firestoreUpdates.lastMessage = updates.lastMessage;
      if (updates.messageCount !== undefined) firestoreUpdates.messageCount = updates.messageCount;
      if (updates.timestamp !== undefined) firestoreUpdates.timestamp = Timestamp.fromDate(updates.timestamp);
      
      await updateDoc(conversationRef, firestoreUpdates);
      
      // Update local state
      set(state => ({
        conversations: state.conversations.map(c => 
          c.id === conversationId ? { ...c, ...updates } : c
        )
      }));
    } catch (error) {
      console.error('Error updating conversation:', error);
      throw error;
    }
  },

  clearCurrentConversation: () => {
    set({ currentConversationId: null });
  }
}));

