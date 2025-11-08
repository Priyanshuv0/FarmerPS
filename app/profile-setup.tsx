import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export default function ProfileSetupScreen() {
  const [area, setArea] = useState('');
  const [location, setLocation] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigationType, setIrrigationType] = useState('');
  const [crops, setCrops] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { profile } = useAuth();
  const router = useRouter();

  const handleSave = async () => {
    setError('');

    if (!area || !location) {
      setError('Please fill in all required fields');
      return;
    }

    if (!profile) {
      setError('Profile not found');
      return;
    }

    setLoading(true);
    try {
      const cropsArray = crops.split(',').map((c) => c.trim()).filter(Boolean);

      const { error: farmError } = await supabase.from('farms').insert({
        farmer_id: profile.id,
        area_in_acres: parseFloat(area),
        location,
        soil_type: soilType || null,
        irrigation_type: irrigationType || null,
        main_crops: cropsArray,
      });

      if (farmError) throw farmError;

      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err.message || 'Failed to create farm profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.pexels.com/photos/2132250/pexels-photo-2132250.jpeg' }}
      style={styles.background}
      blurRadius={2}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Setup Your Farm Profile</Text>
          <Text style={styles.subtitle}>Tell us about your farming land</Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Text style={styles.label}>Area of Land (acres) *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 2.5"
            value={area}
            onChangeText={setArea}
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Village, District, State"
            value={location}
            onChangeText={setLocation}
          />

          <Text style={styles.label}>Soil Type</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Loamy, Clay, Sandy"
            value={soilType}
            onChangeText={setSoilType}
          />

          <Text style={styles.label}>Irrigation Type</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Drip, Sprinkler, Flood"
            value={irrigationType}
            onChangeText={setIrrigationType}
          />

          <Text style={styles.label}>Main Crops</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Rice, Wheat, Cotton (comma separated)"
            value={crops}
            onChangeText={setCrops}
            multiline
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Saving...' : 'Complete Setup'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingVertical: 40,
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
    fontSize: 26,
    fontWeight: '700',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  button: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  error: {
    color: '#E74C3C',
    textAlign: 'center',
    marginBottom: 12,
    fontSize: 14,
  },
});
