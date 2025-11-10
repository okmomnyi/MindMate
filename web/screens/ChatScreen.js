import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { generateChatResponse, getDailyQuote, getDailyJoke } from '../services/ai';
import { db } from '../services/firebase';
import ChatBubble from '../components/ChatBubble';
import TypingIndicator from '../components/TypingIndicator';
import QuickActions from '../components/QuickActions';
import MoodTracker from '../components/MoodTracker';
import BreathingExercise from '../components/BreathingExercise';

const ChatScreen = ({ navigation }) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showDailyCheckIn, setShowDailyCheckIn] = useState(false);
  const [showMoodTracker, setShowMoodTracker] = useState(false);
  const [showBreathingExercise, setShowBreathingExercise] = useState(false);
  
  const { user, userProfile, updateUserProfile } = useAuth();
  const { theme } = useTheme();
  const flatListRef = useRef(null);

  useEffect(() => {
    if (user) {
      loadMessages();
      checkDailyCheckIn();
    }
  }, [user]);

  const loadMessages = () => {
    if (!user) return;

    const messagesRef = collection(db, 'users', user.uid, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(loadedMessages);
      setLoading(false);
      
      // Scroll to bottom when new messages arrive
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });

    return unsubscribe;
  };

  const checkDailyCheckIn = () => {
    const today = new Date().toDateString();
    const lastCheckIn = userProfile?.lastCheckIn;
    
    if (!lastCheckIn || new Date(lastCheckIn).toDateString() !== today) {
      setShowDailyCheckIn(true);
    }
  };

  const saveMessage = async (text, isUser, messageType = 'text') => {
    if (!user) return;

    try {
      const messagesRef = collection(db, 'users', user.uid, 'messages');
      await addDoc(messagesRef, {
        text,
        isUser,
        messageType,
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  };

  const sendMessage = async (text = inputText, isQuickAction = false) => {
    if (!text.trim() && !isQuickAction) return;

    const messageText = text.trim();
    setInputText('');
    
    // Save user message
    await saveMessage(messageText, true);
    
    // Show typing indicator
    setIsTyping(true);
    
    try {
      // Generate AI response
      const response = await generateChatResponse(
        messageText,
        userProfile?.botName || 'MindMate',
        userProfile?.botPersonality || 'friend',
        messages.slice(-10) // Last 10 messages for context
      );
      
      // Save bot response
      await saveMessage(response.response, false);
      
      // Text-to-speech if enabled
      if (userProfile?.voiceEnabled) {
        Speech.speak(response.response, {
          language: 'en',
          pitch: 1.0,
          rate: 0.9
        });
      }
      
    } catch (error) {
      console.error('Error sending message:', error);
      await saveMessage("I'm sorry, I'm having trouble responding right now. Please try again.", false);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = async (action) => {
    let message = '';
    
    switch (action) {
      case 'anxiety':
        message = "I'm feeling anxious right now";
        break;
      case 'joke':
        message = getDailyJoke();
        await saveMessage(message, false);
        return;
      case 'motivation':
        message = getDailyQuote();
        await saveMessage(message, false);
        return;
      case 'gratitude':
        message = "I'd like to practice gratitude";
        break;
      case 'breathing':
        setShowBreathingExercise(true);
        return;
      case 'talk':
        message = "I just want to talk";
        break;
      case 'mood':
        setShowMoodTracker(true);
        return;
      default:
        message = action;
    }
    
    await sendMessage(message, true);
  };

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant microphone permission to use voice input');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording', error);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    
    // In a real app, you would convert the recording to text using a speech-to-text service
    // For now, we'll show a placeholder
    Alert.alert(
      'Voice Message',
      'Voice-to-text conversion would happen here. For now, please type your message.',
      [{ text: 'OK' }]
    );
    
    setRecording(null);
  };

  const handleDailyCheckIn = async (mood) => {
    setShowDailyCheckIn(false);
    
    // Save mood and check-in date
    if (updateUserProfile) {
      await updateUserProfile({
        lastCheckIn: new Date().toISOString(),
        lastMood: mood
      });
    }
    
    // Send greeting message
    const greeting = `Good ${getTimeOfDay()}! I see you're feeling ${mood} today. How can I support you?`;
    await saveMessage(greeting, false);
  };

  const handleMoodTrackerClose = async (selectedMood) => {
    setShowMoodTracker(false);
    
    if (selectedMood) {
      const moodMessage = `I've recorded that you're feeling ${selectedMood.label.toLowerCase()} right now. Thank you for sharing with me. How can I help support you today?`;
      await saveMessage(moodMessage, false);
    }
  };

  const handleBreathingExerciseClose = () => {
    setShowBreathingExercise(false);
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  };

  const renderMessage = ({ item, index }) => (
    <ChatBubble
      message={item}
      isUser={item.isUser}
      botName={userProfile?.botName || 'MindMate'}
      theme={theme}
    />
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      paddingTop: 50,
      backgroundColor: theme.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    avatarText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 16,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    headerSubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    settingsButton: {
      padding: 8,
    },
    messagesList: {
      flex: 1,
      paddingHorizontal: 16,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: theme.surface,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    inputWrapper: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      borderRadius: 25,
      borderWidth: 1,
      borderColor: theme.border,
      marginRight: 12,
    },
    textInput: {
      flex: 1,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.text,
      maxHeight: 100,
    },
    voiceButton: {
      padding: 12,
    },
    sendButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      overflow: 'hidden',
    },
    sendButtonGradient: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dailyCheckIn: {
      backgroundColor: theme.surface,
      margin: 16,
      padding: 20,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    checkInTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    checkInSubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 20,
      textAlign: 'center',
    },
    moodOptions: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    moodButton: {
      alignItems: 'center',
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.background,
      minWidth: 60,
    },
    moodEmoji: {
      fontSize: 24,
      marginBottom: 4,
    },
    moodText: {
      fontSize: 12,
      color: theme.text,
      fontWeight: '500',
    },
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={{ color: theme.textSecondary, marginTop: 16 }}>
          Loading your conversation...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(userProfile?.botName || 'MindMate').charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>
              {userProfile?.botName || 'MindMate'}
            </Text>
            <Text style={styles.headerSubtitle}>
              Your {userProfile?.botPersonality || 'friend'} companion
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Ionicons name="settings-outline" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Daily Check-in */}
      {showDailyCheckIn && (
        <View style={styles.dailyCheckIn}>
          <Text style={styles.checkInTitle}>How are you feeling today?</Text>
          <Text style={styles.checkInSubtitle}>
            Let me know your mood so I can better support you
          </Text>
          <View style={styles.moodOptions}>
            {[
              { emoji: '😊', text: 'Great', value: 'great' },
              { emoji: '😌', text: 'Good', value: 'good' },
              { emoji: '😐', text: 'Okay', value: 'okay' },
              { emoji: '😔', text: 'Down', value: 'down' },
              { emoji: '😰', text: 'Anxious', value: 'anxious' }
            ].map((mood) => (
              <TouchableOpacity
                key={mood.value}
                style={styles.moodButton}
                onPress={() => handleDailyCheckIn(mood.value)}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                <Text style={styles.moodText}>{mood.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {/* Typing Indicator */}
      {isTyping && <TypingIndicator theme={theme} />}

      {/* Quick Actions */}
      <QuickActions onAction={handleQuickAction} theme={theme} />

      {/* Input */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message..."
            placeholderTextColor={theme.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={styles.voiceButton}
            onPress={isRecording ? stopRecording : startRecording}
          >
            <Ionicons 
              name={isRecording ? 'stop' : 'mic'} 
              size={24} 
              color={isRecording ? theme.error : theme.textSecondary} 
            />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.sendButton}
          onPress={() => sendMessage()}
          disabled={!inputText.trim()}
        >
          <LinearGradient
            colors={inputText.trim() ? [theme.primary, theme.secondary] : [theme.border, theme.border]}
            style={styles.sendButtonGradient}
          >
            <Ionicons name="send" size={20} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;
