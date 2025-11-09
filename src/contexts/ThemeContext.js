import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const lightTheme = {
  colors: {
    primary: '#007AFF',
    secondary: '#5856D6',
    background: '#FFFFFF',
    surface: '#F2F2F7',
    card: '#FFFFFF',
    text: '#000000',
    textSecondary: '#8E8E93',
    border: '#C6C6C8',
    userBubble: ['#007AFF', '#5856D6'],
    botBubble: '#F2F2F7',
    userBubbleText: '#FFFFFF',
    botBubbleText: '#000000',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    accent: '#FF2D92'
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32
  },
  borderRadius: {
    small: 8,
    medium: 16,
    large: 24
  }
};

const darkTheme = {
  colors: {
    primary: '#0A84FF',
    secondary: '#5E5CE6',
    background: '#000000',
    surface: '#1C1C1E',
    card: '#2C2C2E',
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    border: '#38383A',
    userBubble: ['#007AFF', '#30D158'],
    botBubble: '#2C2C2E',
    userBubbleText: '#FFFFFF',
    botBubbleText: '#FFFFFF',
    success: '#30D158',
    warning: '#FF9F0A',
    error: '#FF453A',
    accent: '#FF375F'
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32
  },
  borderRadius: {
    small: 8,
    medium: 16,
    large: 24
  }
};

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === 'dark');
  const [isAutomatic, setIsAutomatic] = useState(true);

  useEffect(() => {
    loadThemePreference();
  }, []);

  useEffect(() => {
    if (isAutomatic) {
      setIsDarkMode(systemColorScheme === 'dark');
    }
  }, [systemColorScheme, isAutomatic]);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('themePreference');
      const savedAutomatic = await AsyncStorage.getItem('automaticTheme');
      
      if (savedAutomatic !== null) {
        const automatic = JSON.parse(savedAutomatic);
        setIsAutomatic(automatic);
        
        if (!automatic && savedTheme !== null) {
          setIsDarkMode(JSON.parse(savedTheme));
        }
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newMode = !isDarkMode;
      setIsDarkMode(newMode);
      setIsAutomatic(false);
      
      await AsyncStorage.setItem('themePreference', JSON.stringify(newMode));
      await AsyncStorage.setItem('automaticTheme', JSON.stringify(false));
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const setAutomaticTheme = async (automatic) => {
    try {
      setIsAutomatic(automatic);
      await AsyncStorage.setItem('automaticTheme', JSON.stringify(automatic));
      
      if (automatic) {
        setIsDarkMode(systemColorScheme === 'dark');
      }
    } catch (error) {
      console.error('Error saving automatic theme preference:', error);
    }
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  const value = {
    theme,
    isDarkMode,
    isAutomatic,
    toggleTheme,
    setAutomaticTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};


