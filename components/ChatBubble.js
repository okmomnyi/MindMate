import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

const ChatBubble = ({ message, isUser, botName, theme }) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSpeakMessage = () => {
    if (!isUser && message.text) {
      Speech.speak(message.text, {
        language: 'en',
        pitch: 1.0,
        rate: 0.9
      });
    }
  };

  const styles = StyleSheet.create({
    container: {
      marginVertical: 4,
      marginHorizontal: 8,
    },
    messageRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
    },
    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: isUser ? 0 : 8,
      marginLeft: isUser ? 8 : 0,
    },
    avatarText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: 'bold',
    },
    bubbleContainer: {
      maxWidth: '75%',
      marginBottom: 4,
    },
    userBubble: {
      borderRadius: 20,
      borderBottomRightRadius: 6,
      overflow: 'hidden',
    },
    botBubble: {
      backgroundColor: theme.botBubble,
      borderRadius: 20,
      borderBottomLeftRadius: 6,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    userBubbleGradient: {
      padding: 12,
    },
    messageText: {
      fontSize: 16,
      lineHeight: 22,
    },
    userMessageText: {
      color: theme.userBubbleText,
    },
    botMessageText: {
      color: theme.botBubbleText,
    },
    timestamp: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 4,
      textAlign: isUser ? 'right' : 'left',
      paddingHorizontal: 4,
    },
    botActions: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      paddingHorizontal: 4,
    },
    speakButton: {
      padding: 4,
      marginRight: 8,
    },
    emergencyMessage: {
      backgroundColor: theme.error,
      borderColor: theme.error,
    },
    emergencyText: {
      color: '#FFFFFF',
      fontWeight: '500',
    },
  });

  const isEmergencyMessage = message.text && (
    message.text.includes('🚨') || 
    message.text.includes('Crisis') ||
    message.text.includes('988')
  );

  return (
    <View style={styles.container}>
      <View style={styles.messageRow}>
        {!isUser && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(botName || 'MM').charAt(0)}
            </Text>
          </View>
        )}
        
        <View style={styles.bubbleContainer}>
          {isUser ? (
            <View style={styles.userBubble}>
              <LinearGradient
                colors={theme.userBubble}
                style={styles.userBubbleGradient}
              >
                <Text style={[styles.messageText, styles.userMessageText]}>
                  {message.text}
                </Text>
              </LinearGradient>
            </View>
          ) : (
            <View style={[
              styles.botBubble,
              isEmergencyMessage && styles.emergencyMessage
            ]}>
              <Text style={[
                styles.messageText, 
                styles.botMessageText,
                isEmergencyMessage && styles.emergencyText
              ]}>
                {message.text}
              </Text>
            </View>
          )}
          
          <Text style={styles.timestamp}>
            {formatTime(message.timestamp || message.createdAt)}
          </Text>
          
          {!isUser && (
            <View style={styles.botActions}>
              <TouchableOpacity 
                style={styles.speakButton}
                onPress={handleSpeakMessage}
              >
                <Ionicons 
                  name="volume-medium-outline" 
                  size={16} 
                  color={theme.textSecondary} 
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
        
        {isUser && (
          <View style={styles.avatar}>
            <Ionicons name="person" size={16} color="#FFFFFF" />
          </View>
        )}
      </View>
    </View>
  );
};

export default ChatBubble;
