import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Language } from '@/types/database';

export default function LanguageSelectScreen() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('english');
  const [loading, setLoading] = useState(false);
  const { profile, refreshProfile } = useAuth();
  const router = useRouter();

  const languages = [
    { code: 'english' as Language, name: 'English', native: 'English' },
    { code: 'hindi' as Language, name: 'Hindi', native: 'हिंदी' },
    { code: 'telugu' as Language, name: 'Telugu', native: 'తెలుగు' },
    { code: 'malayalam' as Language, name: 'Malayalam', native: 'മലയാളം' },
  ];

  const handleSave = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('farmer_profiles')
        .update({ preferred_language: selectedLanguage })
        .eq('id', profile.id);

      if (error) throw error;

      await refreshProfile();
      router.replace('/profile-setup');
    } catch (err) {
      console.error('Error updating language:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg' }}
      style={styles.background}
      blurRadius={2}
    >
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Choose Your Language</Text>
          <Text style={styles.subtitle}>Select your preferred language</Text>

          <View style={styles.languageList}>
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageButton,
                  selectedLanguage === lang.code && styles.languageButtonActive,
                ]}
                onPress={() => setSelectedLanguage(lang.code)}
              >
                <Text
                  style={[
                    styles.languageText,
                    selectedLanguage === lang.code && styles.languageTextActive,
                  ]}
                >
                  {lang.native}
                </Text>
                <Text
                  style={[
                    styles.languageSubtext,
                    selectedLanguage === lang.code && styles.languageSubtextActive,
                  ]}
                >
                  {lang.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.continueButton, loading && styles.continueButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.continueButtonText}>
              {loading ? 'Saving...' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 30,
  },
  languageList: {
    marginBottom: 30,
  },
  languageButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  languageButtonActive: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  languageText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 4,
  },
  languageTextActive: {
    color: '#2E7D32',
  },
  languageSubtext: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  languageSubtextActive: {
    color: '#4CAF50',
  },
  continueButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    opacity: 0.6,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
