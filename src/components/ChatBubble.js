import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Card } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';
import LinearGradient from 'react-native-linear-gradient';

const ChatBubble = ({ message, isUser, timestamp, isTyping = false }) => {
  const { theme } = useTheme();

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isTyping) {
    return (
      <View style={[styles.container, styles.botContainer]}>
        <Card style={[styles.bubble, styles.botBubble, { backgroundColor: theme.colors.botBubble }]}>
          <Card.Content>
            <View style={styles.typingContainer}>
              <View style={[styles.typingDot, { backgroundColor: theme.colors.textSecondary }]} />
              <View style={[styles.typingDot, { backgroundColor: theme.colors.textSecondary }]} />
              <View style={[styles.typingDot, { backgroundColor: theme.colors.textSecondary }]} />
            </View>
          </Card.Content>
        </Card>
      </View>
    );
  }

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.botContainer]}>
      {isUser ? (
        <LinearGradient
          colors={theme.colors.userBubble}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.bubble, styles.userBubble]}
        >
          <Text style={[styles.userText, { color: theme.colors.userBubbleText }]}>
            {message}
          </Text>
          {timestamp && (
            <Text style={[styles.timestamp, { color: theme.colors.userBubbleText }]}>
              {formatTime(timestamp)}
            </Text>
          )}
        </LinearGradient>
      ) : (
        <Card style={[styles.bubble, styles.botBubble, { backgroundColor: theme.colors.botBubble }]}>
          <Card.Content>
            <Text style={[styles.botText, { color: theme.colors.botBubbleText }]}>
              {message}
            </Text>
            {timestamp && (
              <Text style={[styles.timestamp, { color: theme.colors.textSecondary }]}>
                {formatTime(timestamp)}
              </Text>
            )}
          </Card.Content>
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    paddingHorizontal: 16,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  botContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  botBubble: {
    borderBottomLeftRadius: 4,
  },
  userText: {
    fontSize: 16,
    lineHeight: 20,
  },
  botText: {
    fontSize: 16,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 12,
    marginTop: 4,
    opacity: 0.7,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 2,
    opacity: 0.6,
  },
});

export default ChatBubble;

















