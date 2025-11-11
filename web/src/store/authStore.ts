import { create } from 'zustand';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: Date;
  chatbotName: string;
  chatbotPersonality: string;
  preferences: {
    darkMode: boolean;
    voiceEnabled: boolean;
    notificationsEnabled: boolean;
  };
}

interface AuthState {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<User>;
  signIn: (email: string, password: string) => Promise<User>;
  signInWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  createUserProfile: (user: User, additionalData?: Partial<UserProfile>) => Promise<UserProfile>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  userProfile: null,
  loading: true,

  signUp: async (email: string, password: string, displayName: string) => {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName });
      const userProfile = await get().createUserProfile(user, { displayName });
      set({ user, userProfile });
      return user;
    } catch (error) {
      throw error;
    }
  },

  signIn: async (email: string, password: string) => {
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      set({ user });
      return user;
    } catch (error) {
      throw error;
    }
  },

  signInWithGoogle: async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      set({ user });
      
      // Ensure user profile exists - check if it exists, create if not
      try {
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          // Profile exists, load it
          const userProfile = userDoc.data() as UserProfile;
          set({ userProfile });
        } else {
          // Profile doesn't exist, create it
          await get().createUserProfile(user);
        }
      } catch (profileError) {
        console.error('Error handling user profile after Google sign-in:', profileError);
        // Don't throw - allow sign-in to succeed even if profile creation fails
        // The onAuthStateChanged listener will retry
      }
      
      return user;
    } catch (error) {
      throw error;
    }
  },

  logout: async () => {
    try {
      await signOut(auth);
      set({ user: null, userProfile: null });
    } catch (error) {
      throw error;
    }
  },

  resetPassword: async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw error;
    }
  },

  createUserProfile: async (user: User, additionalData = {}) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      
      // Check if profile already exists
      const existingDoc = await getDoc(userRef);
      if (existingDoc.exists()) {
        // Profile exists, return it
        const existingProfile = existingDoc.data() as UserProfile;
        set({ userProfile: existingProfile });
        return existingProfile;
      }
      
      // Create new profile
      const userData: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || additionalData.displayName || '',
        createdAt: new Date(),
        chatbotName: 'MindMate',
        chatbotPersonality: 'calm therapist',
        preferences: {
          darkMode: false,
          voiceEnabled: true,
          notificationsEnabled: true,
        },
        ...additionalData
      };
      
      // Use merge to avoid overwriting if somehow created concurrently
      await setDoc(userRef, userData, { merge: true });
      set({ userProfile: userData });
      return userData;
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  },

  updateUserProfile: async (updates: Partial<UserProfile>) => {
    try {
      const { user } = get();
      if (!user) throw new Error('No authenticated user');
      
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, updates, { merge: true });
      set({ userProfile: { ...get().userProfile, ...updates } as UserProfile });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }
}));

// Listen to auth state changes
onAuthStateChanged(auth, async (user) => {
  const { userProfile } = useAuthStore.getState();
  
  if (user) {
    useAuthStore.setState({ user });
    
    // Load user profile if not already loaded
    if (!userProfile || userProfile.uid !== user.uid) {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          useAuthStore.setState({ userProfile: userDoc.data() as UserProfile });
        } else {
          // Create profile if it doesn't exist
          await useAuthStore.getState().createUserProfile(user);
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      }
    }
  } else {
    useAuthStore.setState({ user: null, userProfile: null });
  }
  
  useAuthStore.setState({ loading: false });
});
















