import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface ThemeContextType {
  isPremium: boolean;
  themeColors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    card: string;
    accent: string;
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    if (profile) {
      setIsPremium(profile.theme_preference === 'premium');
    }
  }, [profile]);

  const themeColors = isPremium
    ? {
        primary: '#FFD700',
        secondary: '#FFFFFF',
        background: '#FFFFFF',
        text: '#2C3E50',
        card: '#FFF9E6',
        accent: '#DAA520',
      }
    : {
        primary: '#4CAF50',
        secondary: '#8BC34A',
        background: '#F1F8E9',
        text: '#2C3E50',
        card: '#FFFFFF',
        accent: '#689F38',
      };

  return (
    <ThemeContext.Provider value={{ isPremium, themeColors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
