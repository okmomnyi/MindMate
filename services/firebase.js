import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD6V4zGIdIbJY4bte1-KjP_1Mi1vkdGAb8",
  authDomain: "mindmate-3f2b0.firebaseapp.com",
  projectId: "mindmate-3f2b0",
  storageBucket: "mindmate-3f2b0.firebasestorage.app",
  messagingSenderId: "906946680678",
  appId: "1:906946680678:web:c36544f452d72ee5e55aa7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
const auth = getAuth(app);

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
export default app;
