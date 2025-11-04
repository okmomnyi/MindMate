import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Switch,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { collection, deleteDoc, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';

const SettingsScreen = ({ navigation }) => {
  const { user, userProfile, updateUserProfile, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  
  const [showBotNameModal, setShowBotNameModal] = useState(false);
  const [showPersonalityModal, setShowPersonalityModal] = useState(false);
  const [tempBotName, setTempBotName] = useState(userProfile?.botName || 'MindMate');
  const [tempPersonality, setTempPersonality] = useState(userProfile?.botPersonality || 'friend');

  const personalities = [
    { id: 'therapist', name: 'Calm Therapist', description: 'Empathetic and professional support' },
    { id: 'friend', name: 'Friendly Buddy', description: 'Casual and encouraging companion' },
    { id: 'coach', name: 'Motivational Coach', description: 'Energetic and goal-oriented guidance' },
    { id: 'mentor', name: 'Wise Mentor', description: 'Thoughtful advice and life wisdom' }
  ];

  const handleUpdateBotName = async () => {
    if (tempBotName.trim()) {
      await updateUserProfile({ botName: tempBotName.trim() });
      setShowBotNameModal(false);
    }
  };

  const handleUpdatePersonality = async (personalityId) => {
    await updateUserProfile({ botPersonality: personalityId });
    setTempPersonality(personalityId);
    setShowPersonalityModal(false);
  };

  const handleDeleteChatHistory = () => {
    Alert.alert(
      'Delete Chat History',
      'Are you sure you want to permanently delete all your chat history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: deleteChatHistory
        }
      ]
    );
  };

  const deleteChatHistory = async () => {
    try {
      const messagesRef = collection(db, 'users', user.uid, 'messages');
      const snapshot = await getDocs(messagesRef);
      
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      Alert.alert('Success', 'Chat history has been deleted.');
    } catch (error) {
      console.error('Error deleting chat history:', error);
      Alert.alert('Error', 'Failed to delete chat history. Please try again.');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            const result = await logout();
            if (!result.success) {
              Alert.alert('Error', result.error);
            }
          }
        }
      ]
    );
  };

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
    backButton: {
      padding: 8,
      marginRight: 12,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.text,
    },
    scrollContainer: {
      flex: 1,
    },
    section: {
      backgroundColor: theme.surface,
      marginTop: 20,
      marginHorizontal: 16,
      borderRadius: 12,
      overflow: 'hidden',
    },
    sectionHeader: {
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    lastSettingItem: {
      borderBottomWidth: 0,
    },
    settingIcon: {
      marginRight: 12,
    },
    settingContent: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.text,
      marginBottom: 2,
    },
    settingDescription: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    settingValue: {
      fontSize: 14,
      color: theme.primary,
      fontWeight: '500',
    },
    settingArrow: {
      marginLeft: 8,
    },
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      width: '90%',
      maxWidth: 400,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 20,
      textAlign: 'center',
    },
    modalInput: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
      color: theme.text,
      backgroundColor: theme.background,
      marginBottom: 20,
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    modalButton: {
      flex: 1,
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      marginHorizontal: 5,
    },
    cancelButton: {
      backgroundColor: theme.border,
    },
    saveButton: {
      backgroundColor: theme.primary,
    },
    modalButtonText: {
      fontSize: 16,
      fontWeight: '500',
    },
    cancelButtonText: {
      color: theme.text,
    },
    saveButtonText: {
      color: '#FFFFFF',
    },
    personalityOption: {
      padding: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 12,
      backgroundColor: theme.background,
    },
    selectedPersonality: {
      borderColor: theme.primary,
      backgroundColor: theme.primary + '10',
    },
    personalityName: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.text,
      marginBottom: 4,
    },
    personalityDescription: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    dangerSection: {
      backgroundColor: theme.error + '10',
      borderColor: theme.error + '30',
      borderWidth: 1,
    },
    dangerItem: {
      borderBottomColor: theme.error + '30',
    },
    dangerText: {
      color: theme.error,
    },
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* Bot Customization */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bot Customization</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => setShowBotNameModal(true)}
          >
            <Ionicons 
              name="person-outline" 
              size={24} 
              color={theme.primary}
              style={styles.settingIcon}
            />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Bot Name</Text>
              <Text style={styles.settingValue}>
                {userProfile?.botName || 'MindMate'}
              </Text>
            </View>
            <Ionicons 
              name="chevron-forward" 
              size={20} 
              color={theme.textSecondary}
              style={styles.settingArrow}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.settingItem, styles.lastSettingItem]}
            onPress={() => setShowPersonalityModal(true)}
          >
            <Ionicons 
              name="happy-outline" 
              size={24} 
              color={theme.secondary}
              style={styles.settingIcon}
            />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Personality</Text>
              <Text style={styles.settingValue}>
                {personalities.find(p => p.id === userProfile?.botPersonality)?.name || 'Friendly Buddy'}
              </Text>
            </View>
            <Ionicons 
              name="chevron-forward" 
              size={20} 
              color={theme.textSecondary}
              style={styles.settingArrow}
            />
          </TouchableOpacity>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>App Settings</Text>
          </View>
          
          <View style={styles.settingItem}>
            <Ionicons 
              name="moon-outline" 
              size={24} 
              color={theme.accent}
              style={styles.settingIcon}
            />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Dark Mode</Text>
              <Text style={styles.settingDescription}>
                Switch between light and dark themes
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={isDark ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={styles.settingItem}>
            <Ionicons 
              name="volume-high-outline" 
              size={24} 
              color={theme.success}
              style={styles.settingIcon}
            />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Voice Features</Text>
              <Text style={styles.settingDescription}>
                Enable voice input and text-to-speech
              </Text>
            </View>
            <Switch
              value={userProfile?.voiceEnabled || false}
              onValueChange={(value) => updateUserProfile({ voiceEnabled: value })}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={userProfile?.voiceEnabled ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={[styles.settingItem, styles.lastSettingItem]}>
            <Ionicons 
              name="notifications-outline" 
              size={24} 
              color={theme.warning}
              style={styles.settingIcon}
            />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Notifications</Text>
              <Text style={styles.settingDescription}>
                Receive daily check-in reminders
              </Text>
            </View>
            <Switch
              value={userProfile?.notificationsEnabled || false}
              onValueChange={(value) => updateUserProfile({ notificationsEnabled: value })}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={userProfile?.notificationsEnabled ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>
        </View>

        {/* Privacy & Data */}
        <View style={[styles.section, styles.dangerSection]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Privacy & Data</Text>
          </View>
          
          <TouchableOpacity 
            style={[styles.settingItem, styles.dangerItem]}
            onPress={handleDeleteChatHistory}
          >
            <Ionicons 
              name="trash-outline" 
              size={24} 
              color={theme.error}
              style={styles.settingIcon}
            />
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.dangerText]}>
                Delete Chat History
              </Text>
              <Text style={styles.settingDescription}>
                Permanently delete all conversations
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.settingItem, styles.lastSettingItem, styles.dangerItem]}
            onPress={handleLogout}
          >
            <Ionicons 
              name="log-out-outline" 
              size={24} 
              color={theme.error}
              style={styles.settingIcon}
            />
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.dangerText]}>
                Sign Out
              </Text>
              <Text style={styles.settingDescription}>
                Sign out of your account
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bot Name Modal */}
      <Modal
        visible={showBotNameModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowBotNameModal(false)}
      >
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Bot Name</Text>
            <TextInput
              style={styles.modalInput}
              value={tempBotName}
              onChangeText={setTempBotName}
              placeholder="Enter bot name"
              placeholderTextColor={theme.textSecondary}
              maxLength={20}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowBotNameModal(false)}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleUpdateBotName}
              >
                <Text style={[styles.modalButtonText, styles.saveButtonText]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Personality Modal */}
      <Modal
        visible={showPersonalityModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPersonalityModal(false)}
      >
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Personality</Text>
            {personalities.map((personality) => (
              <TouchableOpacity
                key={personality.id}
                style={[
                  styles.personalityOption,
                  tempPersonality === personality.id && styles.selectedPersonality
                ]}
                onPress={() => handleUpdatePersonality(personality.id)}
              >
                <Text style={styles.personalityName}>{personality.name}</Text>
                <Text style={styles.personalityDescription}>
                  {personality.description}
                </Text>
              </TouchableOpacity>
            ))}
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowPersonalityModal(false)}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default SettingsScreen;
