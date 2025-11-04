import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext({});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Light theme colors
const lightTheme = {
  primary: '#007AFF',
  secondary: '#5856D6',
  background: '#FFFFFF',
  surface: '#F2F2F7',
  card: '#FFFFFF',
  text: '#000000',
  textSecondary: '#6D6D80',
  border: '#E5E5EA',
  userBubble: ['#007AFF', '#5856D6'],
  botBubble: '#F2F2F7',
  userBubbleText: '#FFFFFF',
  botBubbleText: '#000000',
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  accent: '#FF2D92',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)'
};

// Dark theme colors
const darkTheme = {
  primary: '#0A84FF',
  secondary: '#5E5CE6',
  background: '#000000',
  surface: '#1C1C1E',
  card: '#2C2C2E',
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  border: '#38383A',
  userBubble: ['#0A84FF', '#30D158'],
  botBubble: '#2C2C2E',
  userBubbleText: '#FFFFFF',
  botBubbleText: '#FFFFFF',
  success: '#30D158',
  warning: '#FF9F0A',
  error: '#FF453A',
  accent: '#FF375F',
  shadow: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.7)'
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const theme = isDark ? darkTheme : lightTheme;

  const value = {
    theme,
    isDark,
    toggleTheme,
    lightTheme,
    darkTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
