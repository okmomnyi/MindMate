import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  isDarkMode: boolean;
  isAutomatic: boolean;
  toggleTheme: () => void;
  setAutomaticTheme: (automatic: boolean) => void;
  setDarkMode: (darkMode: boolean) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      isDarkMode: false,
      isAutomatic: true,

      toggleTheme: () => {
        const newMode = !get().isDarkMode;
        set({ isDarkMode: newMode, isAutomatic: false });
        
        // Update document class for Tailwind
        if (newMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      setAutomaticTheme: (automatic: boolean) => {
        set({ isAutomatic: automatic });
        
        if (automatic) {
          const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          set({ isDarkMode: systemPrefersDark });
          
          if (systemPrefersDark) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      },

      setDarkMode: (darkMode: boolean) => {
        set({ isDarkMode: darkMode, isAutomatic: false });
        
        if (darkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({ 
        isDarkMode: state.isDarkMode, 
        isAutomatic: state.isAutomatic 
      }),
    }
  )
);

// Listen to system theme changes
if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  
  const handleChange = () => {
    const { isAutomatic } = useThemeStore.getState();
    if (isAutomatic) {
      const systemPrefersDark = mediaQuery.matches;
      useThemeStore.getState().setDarkMode(systemPrefersDark);
    }
  };
  
  mediaQuery.addEventListener('change', handleChange);
}
















