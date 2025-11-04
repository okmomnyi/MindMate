import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/firebase';

const { width } = Dimensions.get('window');

const MoodTracker = ({ visible, onClose, theme }) => {
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const { user } = useAuth();

  const moods = [
    { id: 'excellent', emoji: '😄', label: 'Excellent', color: '#4CAF50', value: 5 },
    { id: 'good', emoji: '😊', label: 'Good', color: '#8BC34A', value: 4 },
    { id: 'okay', emoji: '😐', label: 'Okay', color: '#FFC107', value: 3 },
    { id: 'down', emoji: '😔', label: 'Down', color: '#FF9800', value: 2 },
    { id: 'terrible', emoji: '😢', label: 'Terrible', color: '#F44336', value: 1 }
  ];

  useEffect(() => {
    if (visible && user) {
      loadMoodHistory();
    }
  }, [visible, user]);

  const loadMoodHistory = async () => {
    try {
      const moodsRef = collection(db, 'users', user.uid, 'moods');
      const q = query(moodsRef, orderBy('timestamp', 'desc'), limit(7));
      const snapshot = await getDocs(q);
      
      const history = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().timestamp?.toDate() || new Date(doc.data().createdAt)
      }));
      
      setMoodHistory(history);
    } catch (error) {
      console.error('Error loading mood history:', error);
    }
  };

  const saveMood = async (mood) => {
    if (!user) return;

    try {
      const moodsRef = collection(db, 'users', user.uid, 'moods');
      await addDoc(moodsRef, {
        mood: mood.id,
        value: mood.value,
        emoji: mood.emoji,
        label: mood.label,
        timestamp: new Date(),
        createdAt: new Date().toISOString()
      });

      setSelectedMood(mood);
      await loadMoodHistory();
      
      // Close modal after a brief delay
      setTimeout(() => {
        onClose(mood);
      }, 1500);
    } catch (error) {
      console.error('Error saving mood:', error);
    }
  };

  const formatDate = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getAverageMood = () => {
    if (moodHistory.length === 0) return 0;
    const sum = moodHistory.reduce((acc, mood) => acc + mood.value, 0);
    return (sum / moodHistory.length).toFixed(1);
  };

  const styles = StyleSheet.create({
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    container: {
      backgroundColor: theme.surface,
      borderRadius: 20,
      padding: 24,
      width: width * 0.9,
      maxHeight: '80%',
    },
    header: {
      alignItems: 'center',
      marginBottom: 24,
    },
    title: {
      fontSize: 24,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    moodsContainer: {
      marginBottom: 24,
    },
    moodsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    moodButton: {
      width: (width * 0.9 - 48 - 32) / 3, // Account for padding and margins
      aspectRatio: 1,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    selectedMoodButton: {
      borderColor: theme.primary,
      backgroundColor: theme.primary + '20',
    },
    moodEmoji: {
      fontSize: 32,
      marginBottom: 8,
    },
    moodLabel: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.text,
      textAlign: 'center',
    },
    historySection: {
      marginTop: 8,
    },
    historyTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 16,
    },
    historyScroll: {
      maxHeight: 150,
    },
    historyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    historyLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    historyEmoji: {
      fontSize: 20,
      marginRight: 12,
    },
    historyLabel: {
      fontSize: 16,
      color: theme.text,
      fontWeight: '500',
    },
    historyDate: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    averageContainer: {
      backgroundColor: theme.background,
      borderRadius: 12,
      padding: 16,
      marginTop: 16,
      alignItems: 'center',
    },
    averageTitle: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    averageValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.primary,
    },
    averageLabel: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    closeButton: {
      position: 'absolute',
      top: 16,
      right: 16,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmationContainer: {
      alignItems: 'center',
      paddingVertical: 20,
    },
    confirmationEmoji: {
      fontSize: 48,
      marginBottom: 16,
    },
    confirmationText: {
      fontSize: 18,
      fontWeight: '500',
      color: theme.text,
      textAlign: 'center',
    },
    confirmationSubtext: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 8,
    },
  });

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modal}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.closeButton} onPress={() => onClose()}>
            <Ionicons name="close" size={20} color={theme.textSecondary} />
          </TouchableOpacity>

          {selectedMood ? (
            <View style={styles.confirmationContainer}>
              <Text style={styles.confirmationEmoji}>{selectedMood.emoji}</Text>
              <Text style={styles.confirmationText}>
                Thanks for sharing!
              </Text>
              <Text style={styles.confirmationSubtext}>
                Your mood has been recorded. I'm here to support you.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>How are you feeling?</Text>
                <Text style={styles.subtitle}>
                  Track your mood to help me better understand and support you
                </Text>
              </View>

              <View style={styles.moodsContainer}>
                <View style={styles.moodsGrid}>
                  {moods.map((mood) => (
                    <TouchableOpacity
                      key={mood.id}
                      style={[
                        styles.moodButton,
                        { backgroundColor: mood.color + '20' }
                      ]}
                      onPress={() => saveMood(mood)}
                    >
                      <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                      <Text style={styles.moodLabel}>{mood.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {moodHistory.length > 0 && (
                <View style={styles.historySection}>
                  <Text style={styles.historyTitle}>Recent Moods</Text>
                  
                  <ScrollView style={styles.historyScroll} showsVerticalScrollIndicator={false}>
                    {moodHistory.map((mood, index) => (
                      <View key={mood.id} style={styles.historyItem}>
                        <View style={styles.historyLeft}>
                          <Text style={styles.historyEmoji}>{mood.emoji}</Text>
                          <Text style={styles.historyLabel}>{mood.label}</Text>
                        </View>
                        <Text style={styles.historyDate}>
                          {formatDate(mood.date)}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>

                  <View style={styles.averageContainer}>
                    <Text style={styles.averageTitle}>7-Day Average</Text>
                    <Text style={styles.averageValue}>{getAverageMood()}</Text>
                    <Text style={styles.averageLabel}>out of 5.0</Text>
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default MoodTracker;
