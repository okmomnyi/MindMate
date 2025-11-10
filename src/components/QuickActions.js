import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';

const QuickActions = ({ onActionPress }) => {
  const { theme } = useTheme();

  const quickActions = [
    { id: 'anxious', text: 'I feel anxious', emoji: '😰' },
    { id: 'joke', text: 'Tell me a joke', emoji: '😄' },
    { id: 'motivation', text: 'Give me motivation', emoji: '💪' },
    { id: 'breathing', text: 'Help me breathe', emoji: '🫁' },
    { id: 'grateful', text: 'I\'m grateful for...', emoji: '🙏' },
    { id: 'sleep', text: 'I can\'t sleep', emoji: '😴' },
  ];

  const handleActionPress = (action) => {
    const messages = {
      anxious: "I'm feeling really anxious right now. Can you help me calm down?",
      joke: "I need a good laugh. Can you tell me a joke?",
      motivation: "I'm feeling down and need some motivation to keep going.",
      breathing: "I'm feeling overwhelmed. Can you guide me through a breathing exercise?",
      grateful: "I want to practice gratitude. Can you help me think of things I'm grateful for?",
      sleep: "I'm having trouble sleeping. Can you help me relax?",
    };

    onActionPress(messages[action.id] || action.text);
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {quickActions.map((action) => (
          <Button
            key={action.id}
            mode="outlined"
            onPress={() => handleActionPress(action)}
            style={[
              styles.actionButton,
              {
                borderColor: theme.colors.primary,
                backgroundColor: theme.colors.surface,
              }
            ]}
            labelStyle={[
              styles.actionLabel,
              { color: theme.colors.primary }
            ]}
            compact
          >
            {action.emoji} {action.text}
          </Button>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  actionButton: {
    marginRight: 8,
    borderRadius: 20,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default QuickActions;

















