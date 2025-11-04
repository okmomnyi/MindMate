import React, { useState } from 'react';
import { View } from 'react-native';
import ChatScreen from '../screens/ChatScreen';
import MoodTracker from './MoodTracker';
import BreathingExercise from './BreathingExercise';
import { useTheme } from '../contexts/ThemeContext';

const ChatScreenWrapper = ({ navigation }) => {
  const [showMoodTracker, setShowMoodTracker] = useState(false);
  const [showBreathingExercise, setShowBreathingExercise] = useState(false);
  const { theme } = useTheme();

  const handleMoodTrackerClose = (selectedMood) => {
    setShowMoodTracker(false);
    // Additional logic can be added here if needed
  };

  const handleBreathingExerciseClose = () => {
    setShowBreathingExercise(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <ChatScreen 
        navigation={navigation}
        onShowMoodTracker={() => setShowMoodTracker(true)}
        onShowBreathingExercise={() => setShowBreathingExercise(true)}
      />
      
      {/* Mood Tracker Modal */}
      <MoodTracker
        visible={showMoodTracker}
        onClose={handleMoodTrackerClose}
        theme={theme}
      />

      {/* Breathing Exercise Modal */}
      <BreathingExercise
        visible={showBreathingExercise}
        onClose={handleBreathingExerciseClose}
        theme={theme}
      />
    </View>
  );
};

export default ChatScreenWrapper;
