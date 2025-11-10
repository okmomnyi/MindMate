import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

const OnboardingScreen = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const { theme } = useTheme();
  const { updateUserProfile } = useAuth();

  const onboardingSteps = [
    {
      title: "Welcome to MindMate",
      subtitle: "Your personal mental wellness companion",
      description: "I'm here to support you on your mental health journey with personalized conversations, mood tracking, and wellness exercises.",
      icon: "heart",
      color: theme.primary
    },
    {
      title: "AI-Powered Support",
      subtitle: "Intelligent conversations tailored to you",
      description: "I use advanced AI to provide thoughtful responses and can adapt my personality to match your preferences - whether you need a therapist, friend, or coach.",
      icon: "chatbubble-ellipses",
      color: theme.secondary
    },
    {
      title: "Track Your Wellness",
      subtitle: "Monitor your mental health journey",
      description: "Keep track of your daily moods, practice breathing exercises, and receive personalized insights to help you understand your patterns.",
      icon: "analytics",
      color: theme.accent
    },
    {
      title: "Privacy & Security",
      subtitle: "Your conversations are safe with me",
      description: "All your data is encrypted and stored securely. You have full control over your information and can delete it anytime.",
      icon: "shield-checkmark",
      color: theme.success
    },
    {
      title: "Ready to Begin?",
      subtitle: "Let's start your wellness journey",
      description: "I'm excited to be your companion on this journey. Remember, it's okay to not be okay, and seeking support is a sign of strength.",
      icon: "rocket",
      color: theme.primary
    }
  ];

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const completeOnboarding = async () => {
    // Mark onboarding as completed
    await updateUserProfile({ onboardingCompleted: true });
    navigation.replace('Chat');
  };

  const currentStepData = onboardingSteps[currentStep];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContainer: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    skipButton: {
      position: 'absolute',
      top: 50,
      right: 20,
      padding: 12,
    },
    skipText: {
      color: theme.textSecondary,
      fontSize: 16,
      fontWeight: '500',
    },
    iconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: currentStepData.color + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 40,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 12,
    },
    subtitle: {
      fontSize: 18,
      fontWeight: '600',
      color: currentStepData.color,
      textAlign: 'center',
      marginBottom: 24,
    },
    description: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 50,
      paddingHorizontal: 20,
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 40,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginHorizontal: 4,
    },
    activeDot: {
      backgroundColor: theme.primary,
      width: 24,
    },
    inactiveDot: {
      backgroundColor: theme.border,
    },
    buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      paddingHorizontal: 20,
      paddingBottom: 40,
    },
    previousButton: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderWidth: 1,
      borderColor: theme.border,
      minWidth: 100,
      alignItems: 'center',
    },
    previousButtonText: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '500',
    },
    nextButton: {
      borderRadius: 12,
      overflow: 'hidden',
      minWidth: 120,
    },
    nextButtonGradient: {
      paddingVertical: 12,
      paddingHorizontal: 24,
      alignItems: 'center',
    },
    nextButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    placeholderButton: {
      minWidth: 100,
    },
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconContainer}>
          <Ionicons 
            name={currentStepData.icon} 
            size={60} 
            color={currentStepData.color} 
          />
        </View>

        <Text style={styles.title}>{currentStepData.title}</Text>
        <Text style={styles.subtitle}>{currentStepData.subtitle}</Text>
        <Text style={styles.description}>{currentStepData.description}</Text>

        <View style={styles.pagination}>
          {onboardingSteps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentStep ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.buttonContainer}>
        {currentStep > 0 ? (
          <TouchableOpacity style={styles.previousButton} onPress={handlePrevious}>
            <Text style={styles.previousButtonText}>Previous</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholderButton} />
        )}

        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <LinearGradient
            colors={[currentStepData.color, theme.secondary]}
            style={styles.nextButtonGradient}
          >
            <Text style={styles.nextButtonText}>
              {currentStep === onboardingSteps.length - 1 ? 'Get Started' : 'Next'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OnboardingScreen;
