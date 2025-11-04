import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  where,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';

class FirebaseService {
  // Save a message to Firestore
  async saveMessage(userId, message, isUser = true, conversationId = null) {
    try {
      const messageData = {
        userId,
        message,
        isUser,
        timestamp: new Date(),
        conversationId: conversationId || this.generateConversationId()
      };

      const docRef = await addDoc(collection(db, 'messages'), messageData);
      return { id: docRef.id, ...messageData };
    } catch (error) {
      console.error('Error saving message:', error);
      throw error;
    }
  }

  // Get conversation history for a user
  async getConversationHistory(userId, conversationId = null, limitCount = 50) {
    try {
      let q = query(
        collection(db, 'messages'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );

      if (conversationId) {
        q = query(
          collection(db, 'messages'),
          where('userId', '==', userId),
          where('conversationId', '==', conversationId),
          orderBy('timestamp', 'desc'),
          limit(limitCount)
        );
      }

      const querySnapshot = await getDocs(q);
      const messages = [];
      
      querySnapshot.forEach((doc) => {
        messages.push({ id: doc.id, ...doc.data() });
      });

      return messages.reverse(); // Return in chronological order
    } catch (error) {
      console.error('Error getting conversation history:', error);
      throw error;
    }
  }

  // Listen to real-time conversation updates
  subscribeToConversation(userId, conversationId, callback) {
    const q = query(
      collection(db, 'messages'),
      where('userId', '==', userId),
      where('conversationId', '==', conversationId),
      orderBy('timestamp', 'asc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const messages = [];
      querySnapshot.forEach((doc) => {
        messages.push({ id: doc.id, ...doc.data() });
      });
      callback(messages);
    });
  }

  // Save mood entry
  async saveMoodEntry(userId, mood, notes = '') {
    try {
      const moodData = {
        userId,
        mood,
        notes,
        timestamp: new Date(),
        date: new Date().toISOString().split('T')[0] // YYYY-MM-DD format
      };

      const docRef = await addDoc(collection(db, 'moodEntries'), moodData);
      return { id: docRef.id, ...moodData };
    } catch (error) {
      console.error('Error saving mood entry:', error);
      throw error;
    }
  }

  // Get mood history for a user
  async getMoodHistory(userId, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const q = query(
        collection(db, 'moodEntries'),
        where('userId', '==', userId),
        where('timestamp', '>=', startDate),
        orderBy('timestamp', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const moodEntries = [];
      
      querySnapshot.forEach((doc) => {
        moodEntries.push({ id: doc.id, ...doc.data() });
      });

      return moodEntries;
    } catch (error) {
      console.error('Error getting mood history:', error);
      throw error;
    }
  }

  // Save daily check-in
  async saveDailyCheckIn(userId, checkInData) {
    try {
      const checkIn = {
        userId,
        ...checkInData,
        timestamp: new Date(),
        date: new Date().toISOString().split('T')[0]
      };

      const docRef = await addDoc(collection(db, 'dailyCheckIns'), checkIn);
      return { id: docRef.id, ...checkIn };
    } catch (error) {
      console.error('Error saving daily check-in:', error);
      throw error;
    }
  }

  // Get today's check-in
  async getTodaysCheckIn(userId) {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const q = query(
        collection(db, 'dailyCheckIns'),
        where('userId', '==', userId),
        where('date', '==', today)
      );

      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      }
      return null;
    } catch (error) {
      console.error('Error getting today\'s check-in:', error);
      throw error;
    }
  }

  // Delete all chat history for a user
  async deleteAllChatHistory(userId) {
    try {
      const q = query(
        collection(db, 'messages'),
        where('userId', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const deletePromises = [];

      querySnapshot.forEach((doc) => {
        deletePromises.push(deleteDoc(doc.ref));
      });

      await Promise.all(deletePromises);
      return true;
    } catch (error) {
      console.error('Error deleting chat history:', error);
      throw error;
    }
  }

  // Update user preferences
  async updateUserPreferences(userId, preferences) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        preferences: preferences,
        updatedAt: new Date()
      });
      return true;
    } catch (error) {
      console.error('Error updating user preferences:', error);
      throw error;
    }
  }

  // Generate a unique conversation ID
  generateConversationId() {
    return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Save chatbot settings
  async saveChatbotSettings(userId, settings) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        chatbotName: settings.name,
        chatbotPersonality: settings.personality,
        updatedAt: new Date()
      });
      return true;
    } catch (error) {
      console.error('Error saving chatbot settings:', error);
      throw error;
    }
  }
}

export default new FirebaseService();


