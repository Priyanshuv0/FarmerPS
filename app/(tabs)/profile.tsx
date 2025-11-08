import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Farm, PremiumSubscription } from '@/types/database';
import { User, MapPin, Droplet, Crown, LogOut } from 'lucide-react-native';

export default function ProfileScreen() {
  const { profile, signOut } = useAuth();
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

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView style={styles.content}>
        <View style={[styles.header, { backgroundColor: themeColors.card }]}>
          <View style={[styles.avatarCircle, { backgroundColor: themeColors.primary }]}>
            <User
              size={48}
              color={themeColors.primary === '#FFD700' ? '#2C3E50' : '#FFFFFF'}
            />
          </View>
          <Text style={[styles.userName, { color: themeColors.text }]}>Farmer Profile</Text>
          {isPremium && (
            <View style={[styles.premiumBadge, { backgroundColor: '#FFD700' }]}>
              <Crown size={16} color="#2C3E50" />
              <Text style={styles.premiumText}>Premium Member</Text>
            </View>
          )}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#E74C3C" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {farm && (
          <View style={[styles.section, { backgroundColor: themeColors.card }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Farm Details</Text>
            <View style={styles.detailRow}>
              <MapPin size={20} color={themeColors.text} />
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: themeColors.text }]}>Location</Text>
                <Text style={[styles.detailValue, { color: themeColors.text }]}>
                  {farm.location}
                </Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Droplet size={20} color={themeColors.text} />
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: themeColors.text }]}>Area</Text>
                <Text style={[styles.detailValue, { color: themeColors.text }]}>
                  {farm.area_in_acres} acres
                </Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: themeColors.text }]}>Soil Type</Text>
                <Text style={[styles.detailValue, { color: themeColors.text }]}>
                  {farm.soil_type || 'Not specified'}
                </Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: themeColors.text }]}>
                  Irrigation Type
                </Text>
                <Text style={[styles.detailValue, { color: themeColors.text }]}>
                  {farm.irrigation_type || 'Not specified'}
                </Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: themeColors.text }]}>Main Crops</Text>
                <Text style={[styles.detailValue, { color: themeColors.text }]}>
                  {farm.main_crops.join(', ') || 'None'}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={[styles.section, { backgroundColor: themeColors.card }]}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Preferences</Text>
          <View style={styles.detailRow}>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: themeColors.text }]}>Language</Text>
              <Text style={[styles.detailValue, { color: themeColors.text }]}>
                {profile?.preferred_language.charAt(0).toUpperCase()}
                {profile?.preferred_language.slice(1)}
              </Text>
            </View>
          </View>
          {profile?.phone_number && (
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: themeColors.text }]}>Phone</Text>
                <Text style={[styles.detailValue, { color: themeColors.text }]}>
                  {profile.phone_number}
                </Text>
              </View>
            </View>
          )}
        </View>

        {!isPremium && (
          <TouchableOpacity
            style={[styles.premiumButton, { backgroundColor: '#FFD700' }]}
            onPress={() => router.push('/premium')}
          >
            <Crown size={24} color="#2C3E50" />
            <View style={styles.premiumButtonContent}>
              <Text style={styles.premiumButtonTitle}>Upgrade to Premium</Text>
              <Text style={styles.premiumButtonSubtitle}>
                Unlock advanced AI features for ₹1000/year
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {subscription && (
          <View style={[styles.section, { backgroundColor: themeColors.card }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Premium Subscription
            </Text>
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: themeColors.text }]}>Valid Until</Text>
                <Text style={[styles.detailValue, { color: themeColors.text }]}>
                  {new Date(subscription.subscription_end).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: 24,
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    marginTop: 8,
  },
  premiumText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  logoutText: {
    color: '#E74C3C',
    fontWeight: '600',
  },
  section: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    gap: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  premiumButtonContent: {
    flex: 1,
  },
  premiumButtonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 4,
  },
  premiumButtonSubtitle: {
    fontSize: 14,
    color: '#2C3E50',
    opacity: 0.8,
  },
});
