import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BREATHING_EXERCISES } from '../config/constants';

const { width, height } = Dimensions.get('window');

const BreathingExercise = ({ visible, onClose, theme }) => {
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [totalCycles] = useState(4);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (selectedExercise && isActive) {
      startExercise();
    }
    return () => {
      setIsActive(false);
      setCurrentPhase('');
      setCountdown(0);
      setCycle(0);
    };
  }, [selectedExercise, isActive]);

  const startExercise = () => {
    if (selectedExercise.name === '4-7-8 Breathing') {
      start478Breathing();
    } else if (selectedExercise.name === 'Box Breathing') {
      startBoxBreathing();
    } else {
      startDeepBreathing();
    }
  };

  const start478Breathing = () => {
    const phases = [
      { phase: 'Inhale', duration: 4, scale: 1.5 },
      { phase: 'Hold', duration: 7, scale: 1.5 },
      { phase: 'Exhale', duration: 8, scale: 0.8 }
    ];
    
    runBreathingCycle(phases);
  };

  const startBoxBreathing = () => {
    const phases = [
      { phase: 'Inhale', duration: 4, scale: 1.5 },
      { phase: 'Hold', duration: 4, scale: 1.5 },
      { phase: 'Exhale', duration: 4, scale: 0.8 },
      { phase: 'Hold', duration: 4, scale: 0.8 }
    ];
    
    runBreathingCycle(phases);
  };

  const startDeepBreathing = () => {
    const phases = [
      { phase: 'Inhale slowly', duration: 6, scale: 1.5 },
      { phase: 'Exhale slowly', duration: 6, scale: 0.8 }
    ];
    
    runBreathingCycle(phases);
  };

  const runBreathingCycle = (phases) => {
    let currentCycle = 0;
    let phaseIndex = 0;

    const runPhase = () => {
      if (currentCycle >= totalCycles) {
        completeExercise();
        return;
      }

      const currentPhaseData = phases[phaseIndex];
      setCurrentPhase(currentPhaseData.phase);
      
      // Animate the breathing circle
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: currentPhaseData.scale,
          duration: currentPhaseData.duration * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: currentPhaseData.phase.includes('Inhale') ? 0.8 : 0.3,
          duration: currentPhaseData.duration * 1000,
          useNativeDriver: true,
        })
      ]).start();

      // Countdown
      let timeLeft = currentPhaseData.duration;
      setCountdown(timeLeft);
      
      const countdownInterval = setInterval(() => {
        timeLeft--;
        setCountdown(timeLeft);
        
        if (timeLeft <= 0) {
          clearInterval(countdownInterval);
          phaseIndex++;
          
          if (phaseIndex >= phases.length) {
            phaseIndex = 0;
            currentCycle++;
            setCycle(currentCycle + 1);
          }
          
          if (isActive) {
            setTimeout(runPhase, 500);
          }
        }
      }, 1000);
    };

    setCycle(1);
    runPhase();
  };

  const completeExercise = () => {
    setIsActive(false);
    setCurrentPhase('Complete! 🌟');
    setCountdown(0);
    
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0.5,
        duration: 1000,
        useNativeDriver: true,
      })
    ]).start();

    setTimeout(() => {
      onClose();
      resetExercise();
    }, 2000);
  };

  const resetExercise = () => {
    setSelectedExercise(null);
    setIsActive(false);
    setCurrentPhase('');
    setCountdown(0);
    setCycle(0);
    scaleAnim.setValue(1);
    opacityAnim.setValue(0.3);
  };

  const stopExercise = () => {
    setIsActive(false);
    resetExercise();
  };

  const styles = StyleSheet.create({
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.8)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    container: {
      backgroundColor: theme.surface,
      borderRadius: 20,
      padding: 24,
      width: width * 0.9,
      maxHeight: height * 0.8,
      alignItems: 'center',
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
    title: {
      fontSize: 24,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: 22,
    },
    exerciseList: {
      width: '100%',
    },
    exerciseCard: {
      backgroundColor: theme.background,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    exerciseName: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 8,
    },
    exerciseBenefits: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 12,
      fontStyle: 'italic',
    },
    exerciseSteps: {
      marginBottom: 12,
    },
    stepText: {
      fontSize: 14,
      color: theme.text,
      marginBottom: 4,
      paddingLeft: 8,
    },
    startButton: {
      backgroundColor: theme.primary,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 24,
      alignItems: 'center',
    },
    startButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    exerciseContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      width: '100%',
    },
    breathingCircle: {
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 40,
    },
    phaseText: {
      fontSize: 24,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 16,
      textAlign: 'center',
    },
    countdownText: {
      fontSize: 48,
      fontWeight: 'bold',
      color: theme.primary,
      marginBottom: 16,
    },
    cycleText: {
      fontSize: 16,
      color: theme.textSecondary,
      marginBottom: 32,
    },
    controlButtons: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%',
    },
    controlButton: {
      backgroundColor: theme.border,
      borderRadius: 25,
      paddingVertical: 12,
      paddingHorizontal: 24,
      minWidth: 100,
      alignItems: 'center',
    },
    stopButton: {
      backgroundColor: theme.error,
    },
    controlButtonText: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.text,
    },
    stopButtonText: {
      color: '#FFFFFF',
    },
    completeText: {
      fontSize: 28,
      fontWeight: '600',
      color: theme.success,
      textAlign: 'center',
      marginTop: 20,
    },
  });

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {
        stopExercise();
        onClose();
      }}
    >
      <View style={styles.modal}>
        <View style={styles.container}>
          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={() => {
              stopExercise();
              onClose();
            }}
          >
            <Ionicons name="close" size={20} color={theme.textSecondary} />
          </TouchableOpacity>

          {!selectedExercise ? (
            <>
              <Text style={styles.title}>Breathing Exercises</Text>
              <Text style={styles.subtitle}>
                Choose a breathing exercise to help you relax and center yourself
              </Text>

              <View style={styles.exerciseList}>
                {BREATHING_EXERCISES.map((exercise, index) => (
                  <View key={index} style={styles.exerciseCard}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.exerciseBenefits}>{exercise.benefits}</Text>
                    
                    <View style={styles.exerciseSteps}>
                      {exercise.steps.map((step, stepIndex) => (
                        <Text key={stepIndex} style={styles.stepText}>
                          • {step}
                        </Text>
                      ))}
                    </View>

                    <TouchableOpacity
                      style={styles.startButton}
                      onPress={() => {
                        setSelectedExercise(exercise);
                        setIsActive(true);
                      }}
                    >
                      <Text style={styles.startButtonText}>Start Exercise</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.exerciseContainer}>
              <Text style={styles.title}>{selectedExercise.name}</Text>
              
              <Animated.View
                style={[
                  styles.breathingCircle,
                  {
                    transform: [{ scale: scaleAnim }],
                    opacity: opacityAnim,
                  },
                ]}
              >
                <Text style={styles.countdownText}>{countdown}</Text>
              </Animated.View>

              <Text style={styles.phaseText}>{currentPhase}</Text>
              
              {isActive && (
                <Text style={styles.cycleText}>
                  Cycle {cycle} of {totalCycles}
                </Text>
              )}

              {currentPhase === 'Complete! 🌟' && (
                <Text style={styles.completeText}>
                  Well done! Take a moment to notice how you feel.
                </Text>
              )}

              {isActive && (
                <View style={styles.controlButtons}>
                  <TouchableOpacity
                    style={[styles.controlButton, styles.stopButton]}
                    onPress={stopExercise}
                  >
                    <Text style={[styles.controlButtonText, styles.stopButtonText]}>
                      Stop
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default BreathingExercise;
