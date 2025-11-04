import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const QuickActions = ({ onAction, theme }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const quickActions = [
    {
      id: 'anxiety',
      title: 'I feel anxious',
      icon: 'heart-outline',
      color: theme.warning,
    },
    {
      id: 'joke',
      title: 'Tell me a joke',
      icon: 'happy-outline',
      color: theme.success,
    },
    {
      id: 'motivation',
      title: 'Give me motivation',
      icon: 'flash-outline',
      color: theme.accent,
    },
    {
      id: 'mood',
      title: 'Track my mood',
      icon: 'analytics-outline',
      color: theme.primary,
    },
    {
      id: 'breathing',
      title: 'Breathing exercise',
      icon: 'leaf-outline',
      color: theme.success,
    },
    {
      id: 'talk',
      title: 'Just want to talk',
      icon: 'chatbubble-outline',
      color: theme.secondary,
    },
  ];

  const handleActionPress = (actionId) => {
    setIsExpanded(false);
    onAction(actionId);
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.surface,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    headerText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    toggleButton: {
      padding: 4,
    },
    actionsContainer: {
      paddingHorizontal: 12,
      paddingBottom: 12,
    },
    actionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 8,
      marginHorizontal: 2,
      borderWidth: 1,
      borderColor: theme.border,
      minWidth: '48%',
      maxWidth: '48%',
    },
    actionIcon: {
      marginRight: 6,
    },
    actionText: {
      fontSize: 13,
      fontWeight: '500',
      color: theme.text,
      flex: 1,
    },
    collapsedActions: {
      flexDirection: 'row',
      paddingHorizontal: 12,
      paddingBottom: 12,
    },
    collapsedActionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.background,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginRight: 8,
      borderWidth: 1,
      borderColor: theme.border,
    },
    collapsedActionText: {
      fontSize: 13,
      fontWeight: '500',
      color: theme.text,
      marginLeft: 6,
    },
  });

  if (!isExpanded) {
    return (
      <View style={styles.container}>
        <TouchableOpacity 
          style={styles.header}
          onPress={() => setIsExpanded(true)}
        >
          <Text style={styles.headerText}>Quick Actions</Text>
          <View style={styles.toggleButton}>
            <Ionicons name="chevron-up" size={20} color={theme.textSecondary} />
          </View>
        </TouchableOpacity>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.collapsedActions}
        >
          {quickActions.slice(0, 3).map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.collapsedActionButton}
              onPress={() => handleActionPress(action.id)}
            >
              <Ionicons 
                name={action.icon} 
                size={16} 
                color={action.color} 
              />
              <Text style={styles.collapsedActionText}>
                {action.title}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.header}
        onPress={() => setIsExpanded(false)}
      >
        <Text style={styles.headerText}>Quick Actions</Text>
        <View style={styles.toggleButton}>
          <Ionicons name="chevron-down" size={20} color={theme.textSecondary} />
        </View>
      </TouchableOpacity>
      
      <View style={styles.actionsContainer}>
        <View style={styles.actionsRow}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionButton}
              onPress={() => handleActionPress(action.id)}
            >
              <Ionicons 
                name={action.icon} 
                size={16} 
                color={action.color}
                style={styles.actionIcon}
              />
              <Text style={styles.actionText} numberOfLines={1}>
                {action.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

export default QuickActions;
