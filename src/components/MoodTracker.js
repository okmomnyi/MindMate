import React, { useState } from 'react';
import { View, StyleSheet, Modal, Alert } from 'react-native';
import { Text, Button, Card, TextInput } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';
import FirebaseService from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';

const MoodTracker = ({ visible, onClose }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const moods = [
    { emoji: '😊', label: 'Great', value: 'great' },
    { emoji: '😐', label: 'Okay', value: 'okay' },
    { emoji: '😔', label: 'Down', value: 'down' },
    { emoji: '😰', label: 'Anxious', value: 'anxious' },
    { emoji: '😴', label: 'Tired', value: 'tired' },
    { emoji: '😡', label: 'Frustrated', value: 'frustrated' },
  ];

  const handleMoodSubmit = async () => {
    if (!selectedMood) {
      Alert.alert('Select Mood', 'Please select how you\'re feeling');
      return;
    }

    setLoading(true);
    try {
      await FirebaseService.saveMoodEntry(user.uid, selectedMood, notes);
      Alert.alert('Mood Saved', 'Thank you for sharing how you feel!');
      onClose();
      setSelectedMood(null);
      setNotes('');
    } catch (error) {
      Alert.alert('Error', 'Failed to save mood entry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            How are you feeling?
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Your mood helps us provide better support
          </Text>
        </View>

        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Select your mood:
            </Text>
            
            <View style={styles.moodGrid}>
              {moods.map((mood) => (
                <Button
                  key={mood.value}
                  mode={selectedMood === mood.value ? 'contained' : 'outlined'}
                  onPress={() => setSelectedMood(mood.value)}
                  style={[
                    styles.moodButton,
                    selectedMood === mood.value && { backgroundColor: theme.colors.primary }
                  ]}
                  labelStyle={[
                    styles.moodLabel,
                    selectedMood === mood.value && { color: theme.colors.userBubbleText }
                  ]}
                >
                  {mood.emoji} {mood.label}
                </Button>
              ))}
            </View>

            <TextInput
              label="Additional notes (optional)"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={styles.notesInput}
              theme={{ colors: { primary: theme.colors.primary } }}
            />

            <View style={styles.buttonContainer}>
              <Button
                mode="outlined"
                onPress={onClose}
                style={[styles.button, { borderColor: theme.colors.primary }]}
                labelStyle={[styles.buttonLabel, { color: theme.colors.primary }]}
              >
                Cancel
              </Button>
              
              <Button
                mode="contained"
                onPress={handleMoodSubmit}
                loading={loading}
                disabled={loading || !selectedMood}
                style={[styles.button, { backgroundColor: theme.colors.primary }]}
                labelStyle={styles.buttonLabel}
              >
                Save Mood
              </Button>
            </View>
          </Card.Content>
        </Card>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  card: {
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  moodButton: {
    width: '48%',
    marginBottom: 12,
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  notesInput: {
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MoodTracker;

















