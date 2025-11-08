import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ImageBackground, Modal, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { PremiumSubscription } from '@/types/database';
import { Crown, Check, X, LogOut } from 'lucide-react-native';
import { PremiumCards } from '@/components/premiumCards';

export default function PremiumScreen() {
  const { profile, refreshProfile, signOut } = useAuth();
  const { isPremium, themeColors } = useTheme();
  const router = useRouter();
  const [subscription, setSubscription] = useState<PremiumSubscription | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);

  useEffect(() => {
    loadSubscription();
  }, [profile]);

  const loadSubscription = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('premium_subscriptions')
      .select('*')
      .eq('farmer_id', profile.id)
      .eq('is_active', true)
      .maybeSingle();

    if (data) setSubscription(data);
  };

  const handleUpgrade = () => {
    setShowPaymentModal(true);
  };

  const handlePaymentComplete = async () => {
    if (!profile) return;

    const subscriptionEnd = new Date();
    subscriptionEnd.setDate(subscriptionEnd.getDate() + 365);

    const { error: subError } = await supabase.from('premium_subscriptions').insert({
      farmer_id: profile.id,
      subscription_end: subscriptionEnd.toISOString(),
      amount_paid: 1000,
      payment_status: 'completed',
      transaction_id: `TXN${Date.now()}`,
      is_active: true,
    });

    if (subError) {
      console.error('Error creating subscription:', subError);
      return;
    }

    const { error: profileError } = await supabase
      .from('farmer_profiles')
      .update({ theme_preference: 'premium' })
      .eq('id', profile.id);

    if (profileError) {
      console.error('Error updating theme:', profileError);
      return;
    }

    setPaymentComplete(true);
    await refreshProfile();
    await loadSubscription();

    setTimeout(() => {
      setShowPaymentModal(false);
      setPaymentComplete(false);
    }, 2000);
  };

  const handleLogout = async () => {
    await signOut();
    router.replace('/auth/login');
  };

  const backgroundImage = isPremium
    ? 'https://images.pexels.com/photos/2132250/pexels-photo-2132250.jpeg'
    : 'https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg';

  return (
    <ImageBackground source={{ uri: backgroundImage }} style={styles.background} blurRadius={1}>
      <View style={styles.container}>
        <View style={styles.headerBar}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#E74C3C" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {!isPremium ? (
            <>
              <View style={[styles.hero, { backgroundColor: themeColors.card }]}>
                <Crown size={64} color="#FFD700" />
                <Text style={[styles.heroTitle, { color: themeColors.text }]}>
                  Upgrade to Premium
                </Text>
                <Text style={[styles.heroSubtitle, { color: themeColors.text }]}>
                  Unlock advanced AI features
                </Text>
                <Text style={[styles.price, { color: themeColors.text }]}>
                  ₹1,000 <Text style={styles.priceSubtext}>/ year</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.upgradeButton, { backgroundColor: '#FFD700' }]}
                  onPress={handleUpgrade}
                >
                  <Text style={styles.upgradeButtonText}>Get Premium</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.features}>
                <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                  Premium Features
                </Text>
                <View style={[styles.featureCard, { backgroundColor: themeColors.card }]}>
                  <Check size={24} color="#4CAF50" />
                  <Text style={[styles.featureText, { color: themeColors.text }]}>
                    Gold & White Premium Theme
                  </Text>
                </View>
                <View style={[styles.featureCard, { backgroundColor: themeColors.card }]}>
                  <Check size={24} color="#4CAF50" />
                  <Text style={[styles.featureText, { color: themeColors.text }]}>
                    AI-Powered Breed Recognition
                  </Text>
                </View>
                <View style={[styles.featureCard, { backgroundColor: themeColors.card }]}>
                  <Check size={24} color="#4CAF50" />
                  <Text style={[styles.featureText, { color: themeColors.text }]}>
                    Smart Crop Advisory System
                  </Text>
                </View>
                <View style={[styles.featureCard, { backgroundColor: themeColors.card }]}>
                  <Check size={24} color="#4CAF50" />
                  <Text style={[styles.featureText, { color: themeColors.text }]}>
                    AI Crop Recommendations
                  </Text>
                </View>
                <View style={[styles.featureCard, { backgroundColor: themeColors.card }]}>
                  <Check size={24} color="#4CAF50" />
                  <Text style={[styles.featureText, { color: themeColors.text }]}>
                    Crop Yield Predictions
                  </Text>
                </View>
                <View style={[styles.featureCard, { backgroundColor: themeColors.card }]}>
                  <Check size={24} color="#4CAF50" />
                  <Text style={[styles.featureText, { color: themeColors.text }]}>
                    Access to Video Tutorials
                  </Text>
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={[styles.premiumHeader, { backgroundColor: themeColors.card }]}>
                <Crown size={48} color="#FFD700" />
                <Text style={[styles.premiumTitle, { color: themeColors.text }]}>
                  Premium Features
                </Text>
                <Text style={[styles.premiumSubtitle, { color: themeColors.text }]}>
                  Jai Jawan Jai Kisan
                </Text>
                {subscription && (
                  <Text style={[styles.validUntil, { color: themeColors.text }]}>
                    Valid until: {new Date(subscription.subscription_end).toLocaleDateString()}
                  </Text>
                )}
              </View>

              <PremiumCards themeColors={themeColors} />
            </>
          )}
        </ScrollView>

        <Modal visible={showPaymentModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: themeColors.card }]}>
              {!paymentComplete ? (
                <>
                  <Text style={[styles.modalTitle, { color: themeColors.text }]}>
                    Complete Payment
                  </Text>
                  <Text style={[styles.modalSubtitle, { color: themeColors.text }]}>
                    Jai Jawan Jai Kisan
                  </Text>

                  <View style={styles.qrContainer}>
                    <View style={styles.qrPlaceholder}>
                      <Text style={styles.qrText}>QR Code</Text>
                      <Text style={styles.qrAmount}>₹1,000</Text>
                    </View>
                  </View>

                  <Text style={[styles.qrInstruction, { color: themeColors.text }]}>
                    Scan the QR code to complete payment
                  </Text>

                  <TouchableOpacity
                    style={[styles.completeButton, { backgroundColor: '#4CAF50' }]}
                    onPress={handlePaymentComplete}
                  >
                    <Text style={styles.completeButtonText}>I've Completed Payment</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.cancelPaymentButton}
                    onPress={() => setShowPaymentModal(false)}
                  >
                    <Text style={styles.cancelPaymentText}>Cancel</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={styles.successContainer}>
                  <Check size={64} color="#4CAF50" />
                  <Text style={[styles.successText, { color: themeColors.text }]}>
                    Payment Successful!
                  </Text>
                  <Text style={[styles.successSubtext, { color: themeColors.text }]}>
                    Welcome to Premium
                  </Text>
                </View>
              )}
            </View>
          </View>
        </Modal>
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
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    paddingTop: 60,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  logoutText: {
    color: '#E74C3C',
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  hero: {
    margin: 16,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 16,
  },
  heroSubtitle: {
    fontSize: 16,
    opacity: 0.8,
    marginTop: 8,
    marginBottom: 16,
  },
  price: {
    fontSize: 48,
    fontWeight: '700',
    marginBottom: 24,
  },
  priceSubtext: {
    fontSize: 18,
    fontWeight: '400',
  },
  upgradeButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  upgradeButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
  },
  features: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featureText: {
    fontSize: 16,
    flex: 1,
  },
  premiumHeader: {
    margin: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  premiumTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 12,
  },
  premiumSubtitle: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 4,
  },
  validUntil: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 24,
  },
  qrContainer: {
    marginBottom: 24,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  qrText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  qrAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C3E50',
    marginTop: 8,
  },
  qrInstruction: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    opacity: 0.8,
  },
  completeButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  completeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelPaymentButton: {
    paddingVertical: 12,
  },
  cancelPaymentText: {
    color: '#7F8C8D',
    fontSize: 14,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  successText: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 16,
  },
  successSubtext: {
    fontSize: 16,
    opacity: 0.8,
    marginTop: 8,
  },
});
