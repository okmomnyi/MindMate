import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const TypingIndicator = ({ theme }) => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDots = () => {
      const animationDuration = 600;
      const delayBetweenDots = 200;

      const createDotAnimation = (dot, delay) => {
        return Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: animationDuration,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: animationDuration,
            useNativeDriver: true,
          }),
        ]);
      };

      const animation = Animated.loop(
        Animated.parallel([
          createDotAnimation(dot1, 0),
          createDotAnimation(dot2, delayBetweenDots),
          createDotAnimation(dot3, delayBetweenDots * 2),
        ])
      );

      animation.start();

      return () => animation.stop();
    };

    const cleanup = animateDots();
    return cleanup;
  }, [dot1, dot2, dot3]);

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      marginVertical: 8,
      marginHorizontal: 16,
    },
    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    avatarText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: 'bold',
    },
    typingBubble: {
      backgroundColor: theme.botBubble,
      borderRadius: 20,
      borderBottomLeftRadius: 6,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 44,
    },
    typingText: {
      color: theme.textSecondary,
      fontSize: 14,
      marginRight: 8,
      fontStyle: 'italic',
    },
    dotsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.textSecondary,
      marginHorizontal: 1,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>MM</Text>
      </View>
      
      <View style={styles.typingBubble}>
        <Text style={styles.typingText}>typing</Text>
        <View style={styles.dotsContainer}>
          <Animated.View 
            style={[
              styles.dot, 
              { 
                opacity: dot1,
                transform: [{ 
                  scale: dot1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.3]
                  })
                }]
              }
            ]} 
          />
          <Animated.View 
            style={[
              styles.dot, 
              { 
                opacity: dot2,
                transform: [{ 
                  scale: dot2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.3]
                  })
                }]
              }
            ]} 
          />
          <Animated.View 
            style={[
              styles.dot, 
              { 
                opacity: dot3,
                transform: [{ 
                  scale: dot3.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.3]
                  })
                }]
              }
            ]} 
          />
        </View>
      </View>
    </View>
  );
};

export default TypingIndicator;
