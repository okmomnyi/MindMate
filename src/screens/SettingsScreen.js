import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Text, 
  List, 
  Switch, 
  Button, 
  Card, 
  TextInput,
  Divider,
  RadioButton
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import FirebaseService from '../services/firebase';

const SettingsScreen = ({ navigation }) => {
  const { theme, isDarkMode, toggleTheme, setAutomaticTheme } = useTheme();
  const { user, userProfile, updateUserProfile, logout } = useAuth();
  const [chatbotName, setChatbotName] = useState(userProfile?.chatbotName || 'MindMate');
  const [chatbotPersonality, setChatbotPersonality] = useState(userProfile?.chatbotPersonality || 'calm therapist');
  const [loading, setLoading] = useState(false);

  const personalities = [
    { value: 'calm therapist', label: 'Calm Therapist', description: 'Professional and empathetic' },
    { value: 'friendly buddy', label: 'Friendly Buddy', description: 'Casual and supportive' },
    { value: 'motivational coach', label: 'Motivational Coach', description: 'Encouraging and inspiring' },
    { value: 'mindful guide', label: 'Mindful Guide', description: 'Peaceful and meditative' },
  ];

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      await FirebaseService.saveChatbotSettings(user.uid, {
        name: chatbotName,
        personality: chatbotPersonality
      });
      
      await updateUserProfile({
        chatbotName,
        chatbotPersonality
      });
      
      Alert.alert('Success', 'Settings saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVoice = async (enabled) => {
    try {
      const newPreferences = {
        ...userProfile?.preferences,
        voiceEnabled: enabled
      };
      await FirebaseService.updateUserPreferences(user.uid, newPreferences);
      await updateUserProfile({ preferences: newPreferences });
    } catch (error) {
      Alert.alert('Error', 'Failed to update voice settings');
    }
  };

  const handleToggleNotifications = async (enabled) => {
    try {
      const newPreferences = {
        ...userProfile?.preferences,
        notificationsEnabled: enabled
      };
      await FirebaseService.updateUserPreferences(user.uid, newPreferences);
      await updateUserProfile({ preferences: newPreferences });
    } catch (error) {
      Alert.alert('Error', 'Failed to update notification settings');
    }
  };

  const handleDeleteChatHistory = () => {
    Alert.alert(
      'Delete Chat History',
      'This will permanently delete all your chat history. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await FirebaseService.deleteAllChatHistory(user.uid);
              Alert.alert('Success', 'Chat history deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete chat history');
            }
          }
        }
      ]
    );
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
          onPress: logout
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Button
            mode="text"
            onPress={() => navigation.goBack()}
            icon="arrow-left"
            labelStyle={{ color: theme.colors.primary }}
          >
            Back
          </Button>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Settings
          </Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Chatbot Customization */}
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Chatbot Customization
            </Text>
            
            <TextInput
              label="Chatbot Name"
              value={chatbotName}
              onChangeText={setChatbotName}
              style={styles.input}
              theme={{ colors: { primary: theme.colors.primary } }}
            />

            <Text style={[styles.subsectionTitle, { color: theme.colors.text }]}>
              Personality
            </Text>
            
            {personalities.map((personality) => (
              <RadioButton.Item
                key={personality.value}
                label={personality.label}
                value={personality.value}
                status={chatbotPersonality === personality.value ? 'checked' : 'unchecked'}
                onPress={() => setChatbotPersonality(personality.value)}
                labelStyle={{ color: theme.colors.text }}
              />
            ))}
          </Card.Content>
        </Card>

        {/* App Preferences */}
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              App Preferences
            </Text>
            
            <List.Item
              title="Dark Mode"
              description="Toggle between light and dark themes"
              right={() => (
                <Switch
                  value={isDarkMode}
                  onValueChange={toggleTheme}
                  color={theme.colors.primary}
                />
              )}
              titleStyle={{ color: theme.colors.text }}
              descriptionStyle={{ color: theme.colors.textSecondary }}
            />
            
            <Divider style={styles.divider} />
            
            <List.Item
              title="Voice Features"
              description="Enable voice input and text-to-speech"
              right={() => (
                <Switch
                  value={userProfile?.preferences?.voiceEnabled || false}
                  onValueChange={handleToggleVoice}
                  color={theme.colors.primary}
                />
              )}
              titleStyle={{ color: theme.colors.text }}
              descriptionStyle={{ color: theme.colors.textSecondary }}
            />
            
            <Divider style={styles.divider} />
            
            <List.Item
              title="Notifications"
              description="Receive daily check-in reminders"
              right={() => (
                <Switch
                  value={userProfile?.preferences?.notificationsEnabled || false}
                  onValueChange={handleToggleNotifications}
                  color={theme.colors.primary}
                />
              )}
              titleStyle={{ color: theme.colors.text }}
              descriptionStyle={{ color: theme.colors.textSecondary }}
            />
          </Card.Content>
        </Card>

        {/* Privacy & Data */}
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Privacy & Data
            </Text>
            
            <List.Item
              title="Delete Chat History"
              description="Permanently delete all your conversations"
              right={() => (
                <Button
                  mode="outlined"
                  onPress={handleDeleteChatHistory}
                  style={[styles.dangerButton, { borderColor: theme.colors.error }]}
                  labelStyle={{ color: theme.colors.error }}
                  compact
                >
                  Delete
                </Button>
              )}
              titleStyle={{ color: theme.colors.text }}
              descriptionStyle={{ color: theme.colors.textSecondary }}
            />
          </Card.Content>
        </Card>

        {/* Save Button */}
        <Button
          mode="contained"
          onPress={handleSaveSettings}
          loading={loading}
          disabled={loading}
          style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}
          labelStyle={styles.saveButtonLabel}
        >
          Save Settings
        </Button>

        {/* Sign Out */}
        <Button
          mode="outlined"
          onPress={handleLogout}
          style={[styles.logoutButton, { borderColor: theme.colors.error }]}
          labelStyle={{ color: theme.colors.error }}
        >
          Sign Out
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  card: {
    margin: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    marginBottom: 16,
  },
  divider: {
    marginVertical: 8,
  },
  dangerButton: {
    marginLeft: 8,
  },
  saveButton: {
    margin: 16,
    paddingVertical: 8,
  },
  saveButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    margin: 16,
    marginTop: 8,
    paddingVertical: 8,
  },
});

export default SettingsScreen;

















