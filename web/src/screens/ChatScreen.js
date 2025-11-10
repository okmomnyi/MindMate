import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  TouchableOpacity
} from 'react-native';
import { 
  Text, 
  TextInput, 
  Button, 
  FAB, 
  IconButton,
  Menu,
  Portal
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';

// Components
import ChatBubble from '../components/ChatBubble';
import TypingIndicator from '../components/TypingIndicator';
import QuickActions from '../components/QuickActions';
import MoodTracker from '../components/MoodTracker';

// Services
import AIService from '../services/ai';
import FirebaseService from '../services/firebase';

const ChatScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { user, userProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [moodTrackerVisible, setMoodTrackerVisible] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  
  const flatListRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    loadConversationHistory();
    checkDailyCheckIn();
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  const loadConversationHistory = async () => {
    try {
      const history = await FirebaseService.getConversationHistory(user.uid, conversationId);
      setMessages(history);
      if (history.length > 0 && !conversationId) {
        setConversationId(history[0].conversationId);
      }
    } catch (error) {
      console.error('Error loading conversation history:', error);
    }
  };

  const checkDailyCheckIn = async () => {
    try {
      const todaysCheckIn = await FirebaseService.getTodaysCheckIn(user.uid);
      if (!todaysCheckIn && messages.length === 0) {
        // Show daily check-in if no messages today
        setTimeout(() => {
          handleQuickAction('How are you feeling today?');
        }, 1000);
      }
    } catch (error) {
      console.error('Error checking daily check-in:', error);
    }
  };

  const scrollToBottom = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  const handleSendMessage = async (text = inputText) => {
    if (!text.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      message: text,
      isUser: true,
      timestamp: new Date(),
      conversationId: conversationId || FirebaseService.generateConversationId()
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Save user message to Firebase
    try {
      await FirebaseService.saveMessage(user.uid, text, true, userMessage.conversationId);
      if (!conversationId) {
        setConversationId(userMessage.conversationId);
      }
    } catch (error) {
      console.error('Error saving user message:', error);
    }

    // Generate AI response
    try {
      const response = await AIService.generateStreamingResponse(
        text,
        userProfile,
        messages,
        (token) => {
          // Handle streaming response
          setMessages(prev => {
            const lastMessage = prev[prev.length - 1];
            if (lastMessage && !lastMessage.isUser) {
              return [...prev.slice(0, -1), { ...lastMessage, message: lastMessage.message + token }];
            } else {
              return [...prev, {
                id: Date.now().toString(),
                message: token,
                isUser: false,
                timestamp: new Date(),
                conversationId: userMessage.conversationId
              }];
            }
          });
        }
      );

      if (response.isCrisis) {
        Alert.alert(
          'Crisis Support',
          'I\'m concerned about what you\'re sharing. Your safety is important. Please consider reaching out to a crisis helpline or emergency services.',
          [
            { text: 'I\'m Safe', style: 'cancel' },
            { text: 'Get Help', onPress: () => showCrisisResources() }
          ]
        );
      }

      // Save AI response to Firebase
      const finalMessage = messages[messages.length - 1];
      if (finalMessage && !finalMessage.isUser) {
        await FirebaseService.saveMessage(user.uid, finalMessage.message, false, userMessage.conversationId);
      }

      // Text-to-speech if enabled
      if (userProfile?.preferences?.voiceEnabled && finalMessage) {
        Speech.speak(finalMessage.message, {
          language: 'en',
          pitch: 1.0,
          rate: 0.8,
        });
      }

    } catch (error) {
      console.error('Error generating AI response:', error);
      Alert.alert('Error', 'Failed to get response. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (actionText) => {
    setInputText(actionText);
    handleSendMessage(actionText);
  };

  const handleVoiceInput = async () => {
    // Voice input implementation would go here
    // For now, just show a placeholder
    Alert.alert('Voice Input', 'Voice input feature coming soon!');
  };

  const showCrisisResources = () => {
    const resources = AIService.getEmergencyResources();
    const crisisText = resources.crisis.resources
      .map(r => `${r.name}: ${r.number}`)
      .join('\n');
    
    Alert.alert('Crisis Resources', crisisText);
  };

  const handleMoodTracker = () => {
    setMoodTrackerVisible(true);
    setMenuVisible(false);
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
    setMenuVisible(false);
  };

  const renderMessage = ({ item, index }) => (
    <ChatBubble
      message={item.message}
      isUser={item.isUser}
      timestamp={item.timestamp}
    />
  );

  const renderTypingIndicator = () => {
    if (!isTyping) return null;
    return <TypingIndicator visible={isTyping} />;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.headerContent}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
              {userProfile?.chatbotName || 'MindMate'}
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
              Your AI companion
            </Text>
          </View>
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <IconButton
                icon="dots-vertical"
                onPress={() => setMenuVisible(true)}
                iconColor={theme.colors.text}
              />
            }
          >
            <Menu.Item onPress={handleMoodTracker} title="Mood Tracker" />
            <Menu.Item onPress={handleSettings} title="Settings" />
          </Menu>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          ListFooterComponent={renderTypingIndicator}
          onContentSizeChange={scrollToBottom}
          onLayout={scrollToBottom}
        />

        {/* Quick Actions */}
        <QuickActions onActionPress={handleQuickAction} />

        {/* Input Area */}
        <View style={[styles.inputContainer, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type a message..."
              multiline
              style={[styles.textInput, { backgroundColor: theme.colors.background }]}
              theme={{ colors: { primary: theme.colors.primary } }}
              onSubmitEditing={() => handleSendMessage()}
            />
            <IconButton
              icon="microphone"
              onPress={handleVoiceInput}
              iconColor={theme.colors.primary}
              disabled={isRecording}
            />
            <Button
              mode="contained"
              onPress={() => handleSendMessage()}
              disabled={!inputText.trim() || isTyping}
              style={[styles.sendButton, { backgroundColor: theme.colors.primary }]}
              compact
            >
              Send
            </Button>
          </View>
        </View>

        {/* Mood Tracker Modal */}
        <MoodTracker
          visible={moodTrackerVisible}
          onClose={() => setMoodTrackerVisible(false)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 8,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    marginRight: 8,
    maxHeight: 100,
  },
  sendButton: {
    marginLeft: 8,
  },
});

export default ChatScreen;




