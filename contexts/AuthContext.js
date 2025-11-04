import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    // For debugging: Skip Firebase and go straight to login screen
    console.log('AuthContext: Setting up auth state...');
    
    // Set a much shorter timeout for testing
    const loadingTimeout = setTimeout(() => {
      console.log('Auth loading timeout - setting loading to false');
      setUser(null); // No user = show login screen
      setUserProfile(null);
      setLoading(false);
    }, 2000); // 2 second timeout for faster testing

    // Try Firebase but don't let it block the app
    try {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        clearTimeout(loadingTimeout);
        console.log('Firebase auth state changed:', user ? 'User logged in' : 'No user');
        if (user) {
          setUser(user);
          await loadUserProfile(user.uid);
        } else {
          setUser(null);
          setUserProfile(null);
        }
        setLoading(false);
      });

      return () => {
        clearTimeout(loadingTimeout);
        unsubscribe();
      };
    } catch (error) {
      console.error('Firebase auth error:', error);
      clearTimeout(loadingTimeout);
      setUser(null);
      setUserProfile(null);
      setLoading(false);
    }
  }, []);

  const loadUserProfile = async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        setUserProfile(userDoc.data());
      } else {
        // Create default profile if it doesn't exist
        const defaultProfile = {
          name: user?.displayName || 'User',
          email: user?.email,
          botName: 'MindMate',
          botPersonality: 'friend',
          darkMode: false,
          voiceEnabled: true,
          notificationsEnabled: true,
          createdAt: new Date().toISOString(),
          lastActive: new Date().toISOString()
        };
        await setDoc(doc(db, 'users', userId), defaultProfile);
        setUserProfile(defaultProfile);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      // Set a default profile even if Firebase fails
      setUserProfile({
        name: 'User',
        email: user?.email || '',
        botName: 'MindMate',
        botPersonality: 'friend',
        darkMode: false,
        voiceEnabled: true,
        notificationsEnabled: true,
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString()
      });
    }
  };

  const signUp = async (email, password, name) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update display name
      await updateProfile(user, { displayName: name });
      
      // Create user profile in Firestore
      const userProfile = {
        name: name,
        email: email,
        botName: 'MindMate',
        botPersonality: 'friend',
        darkMode: false,
        voiceEnabled: true,
        notificationsEnabled: true,
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString()
      };
      
      await setDoc(doc(db, 'users', user.uid), userProfile);
      setUserProfile(userProfile);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signIn = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signInWithApple = async () => {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      // Create a Firebase credential from the Apple ID token
      const { identityToken, email, fullName } = credential;
      
      if (identityToken) {
        // For simplicity, we'll create a user with email/password using Apple ID
        // In production, you'd use Firebase's Apple Auth provider
        const appleUserId = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          identityToken
        );
        
        // Create user profile
        const userProfile = {
          name: fullName ? `${fullName.givenName} ${fullName.familyName}` : 'Apple User',
          email: email || `${appleUserId}@apple.signin`,
          botName: 'MindMate',
          botPersonality: 'friend',
          darkMode: false,
          voiceEnabled: true,
          notificationsEnabled: true,
          createdAt: new Date().toISOString(),
          lastActive: new Date().toISOString(),
          appleId: appleUserId
        };
        
        // Store in Firestore with Apple ID as document ID
        await setDoc(doc(db, 'users', appleUserId), userProfile);
        
        // Set user state (simplified for demo)
        setUser({ uid: appleUserId, email: email, displayName: userProfile.name });
        setUserProfile(userProfile);
        
        return { success: true };
      }
      
      return { success: false, error: 'No identity token received' };
    } catch (error) {
      if (error.code === 'ERR_CANCELED') {
        return { success: false, error: 'Sign in was cancelled' };
      }
      return { success: false, error: error.message };
    }
  };

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateUserProfile = async (updates) => {
    try {
      if (user) {
        const updatedProfile = { 
          ...userProfile, 
          ...updates, 
          lastActive: new Date().toISOString() 
        };
        await setDoc(doc(db, 'users', user.uid), updatedProfile, { merge: true });
        setUserProfile(updatedProfile);
        return { success: true };
      }
      return { success: false, error: 'No user logged in' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    signUp,
    signIn,
    signInWithApple,
    resetPassword,
    logout,
    updateUserProfile,
    loadUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
