import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Farm, PremiumSubscription } from '@/types/database';
import { Sprout, CloudRain, TrendingUp, Crown } from 'lucide-react-native';

export default function HomeScreen() {
  const { profile } = useAuth();
  const { isPremium, themeColors } = useTheme();
  const router = useRouter();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [subscription, setSubscription] = useState<PremiumSubscription | null>(null);

  useEffect(() => {
    loadData();
  }, [profile]);

  const loadData = async () => {
    if (!profile) return;

    const { data: farmData } = await supabase
      .from('farms')
      .select('*')
      .eq('farmer_id', profile.id)
      .maybeSingle();

    if (farmData) setFarm(farmData);

    const { data: subData } = await supabase
      .from('premium_subscriptions')
      .select('*')
      .eq('farmer_id', profile.id)
      .eq('is_active', true)
      .maybeSingle();

    if (subData) setSubscription(subData);
  };

  const backgroundImage = isPremium
    ? 'https://images.pexels.com/photos/2132250/pexels-photo-2132250.jpeg'
    : 'https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg';

  return (
    <ImageBackground source={{ uri: backgroundImage }} style={styles.background} blurRadius={1}>
      <ScrollView style={styles.container}>
        <View style={[styles.header, { backgroundColor: themeColors.card }]}>
          <View style={styles.headerContent}>
            <Text style={[styles.greeting, { color: themeColors.text }]}>Welcome back!</Text>
            {farm && (
              <Text style={[styles.farmName, { color: themeColors.text }]}>
                {farm.location} - {farm.area_in_acres} acres
              </Text>
            )}
          </View>
          {!isPremium && (
            <TouchableOpacity
              style={[styles.premiumBadge, { backgroundColor: '#FFD700' }]}
              onPress={() => router.push('/premium')}
            >
              <Crown size={20} color="#2C3E50" />
              <Text style={styles.premiumText}>Premium</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.quickActions}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: themeColors.card }]}
              onPress={() => router.push('/activities')}
            >
              <Sprout size={32} color={themeColors.primary} />
              <Text style={[styles.actionText, { color: themeColors.text }]}>Log Activity</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: themeColors.card }]}
              onPress={() => router.push('/advisory')}
            >
              <CloudRain size={32} color={themeColors.primary} />
              <Text style={[styles.actionText, { color: themeColors.text }]}>Get Advisory</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: themeColors.card }]}
              onPress={() => router.push('/reminders')}
            >
              <TrendingUp size={32} color={themeColors.primary} />
              <Text style={[styles.actionText, { color: themeColors.text }]}>View Progress</Text>
            </TouchableOpacity>

            {isPremium && (
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: themeColors.card }]}
                onPress={() => router.push('/premium')}
              >
                <Crown size={32} color={themeColors.primary} />
                <Text style={[styles.actionText, { color: themeColors.text }]}>Premium</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {farm && (
          <View style={[styles.farmInfo, { backgroundColor: themeColors.card }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Farm Details</Text>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: themeColors.text }]}>Soil Type:</Text>
              <Text style={[styles.infoValue, { color: themeColors.text }]}>
                {farm.soil_type || 'Not specified'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: themeColors.text }]}>Irrigation:</Text>
              <Text style={[styles.infoValue, { color: themeColors.text }]}>
                {farm.irrigation_type || 'Not specified'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: themeColors.text }]}>Crops:</Text>
              <Text style={[styles.infoValue, { color: themeColors.text }]}>
                {farm.main_crops.join(', ') || 'None'}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  farmName: {
    fontSize: 14,
    opacity: 0.7,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  premiumText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2C3E50',
  },
  quickActions: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  farmInfo: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
  },
});
