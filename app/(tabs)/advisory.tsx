import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Farm, Advisory } from '@/types/database';
import { MessageSquare, CloudRain, Bug, Droplet, Wheat, TrendingUp, Mic } from 'lucide-react-native';

export default function AdvisoryScreen() {
  const { profile } = useAuth();
  const { themeColors } = useTheme();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [advisories, setAdvisories] = useState<Advisory[]>([]);
  const [query, setQuery] = useState('');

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

    if (farmData) {
      setFarm(farmData);
      loadAdvisories(farmData.id);
    }
  };

  const loadAdvisories = async (farmId: string) => {
    const { data } = await supabase
      .from('advisories')
      .select('*')
      .eq('farm_id', farmId)
      .order('created_at', { ascending: false });

    if (data) setAdvisories(data);
  };

  const getAdvisoryIcon = (type: string) => {
    switch (type) {
      case 'weather':
        return CloudRain;
      case 'pest':
        return Bug;
      case 'irrigation':
        return Droplet;
      case 'fertilizer':
        return Wheat;
      case 'market':
        return TrendingUp;
      default:
        return MessageSquare;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return '#E74C3C';
      case 'high':
        return '#E67E22';
      case 'medium':
        return '#F39C12';
      case 'low':
        return '#95A5A6';
      default:
        return '#95A5A6';
    }
  };

  const markAsRead = async (advisoryId: string) => {
    await supabase.from('advisories').update({ is_read: true }).eq('id', advisoryId);
    if (farm) loadAdvisories(farm.id);
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: themeColors.text }]}>Advisory & Assistance</Text>
        </View>

        <View style={[styles.chatInput, { backgroundColor: themeColors.card }]}>
          <TextInput
            style={[styles.input, { color: themeColors.text }]}
            placeholder="Ask me anything about farming..."
            placeholderTextColor={themeColors.text + '80'}
            value={query}
            onChangeText={setQuery}
            multiline
          />
          <View style={styles.inputActions}>
            <TouchableOpacity style={[styles.micButton, { backgroundColor: themeColors.primary }]}>
              <Mic size={20} color={themeColors.primary === '#FFD700' ? '#2C3E50' : '#FFFFFF'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sendButton, { backgroundColor: themeColors.primary }]}
              onPress={() => {}}
            >
              <Text
                style={[
                  styles.sendButtonText,
                  { color: themeColors.primary === '#FFD700' ? '#2C3E50' : '#FFFFFF' },
                ]}
              >
                Send
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.advisoriesSection}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Recent Advisories</Text>

          {advisories.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: themeColors.card }]}>
              <MessageSquare size={48} color={themeColors.text} />
              <Text style={[styles.emptyText, { color: themeColors.text }]}>
                No advisories yet
              </Text>
              <Text style={[styles.emptySubtext, { color: themeColors.text }]}>
                Check back for personalized farming advice
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {advisories.map((advisory) => {
                const Icon = getAdvisoryIcon(advisory.advisory_type);
                return (
                  <TouchableOpacity
                    key={advisory.id}
                    style={[
                      styles.advisoryCard,
                      { backgroundColor: themeColors.card },
                      !advisory.is_read && styles.unreadCard,
                    ]}
                    onPress={() => markAsRead(advisory.id)}
                  >
                    <View style={styles.advisoryHeader}>
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: getPriorityColor(advisory.priority) + '20' },
                        ]}
                      >
                        <Icon size={24} color={getPriorityColor(advisory.priority)} />
                      </View>
                      <View style={styles.advisoryInfo}>
                        <Text style={[styles.advisoryTitle, { color: themeColors.text }]}>
                          {advisory.title}
                        </Text>
                        <Text style={[styles.advisoryType, { color: themeColors.text }]}>
                          {advisory.advisory_type.toUpperCase()} - {advisory.priority.toUpperCase()}
                        </Text>
                      </View>
                      {!advisory.is_read && (
                        <View
                          style={[styles.unreadDot, { backgroundColor: themeColors.primary }]}
                        />
                      )}
                    </View>
                    <Text style={[styles.advisoryMessage, { color: themeColors.text }]}>
                      {advisory.message}
                    </Text>
                    <Text style={[styles.advisoryDate, { color: themeColors.text }]}>
                      {new Date(advisory.created_at).toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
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
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  chatInput: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    fontSize: 14,
    minHeight: 60,
    marginBottom: 12,
  },
  inputActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  micButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    fontWeight: '600',
  },
  advisoriesSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  emptyState: {
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
    textAlign: 'center',
  },
  list: {
    gap: 12,
  },
  advisoryCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  advisoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  advisoryInfo: {
    flex: 1,
  },
  advisoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  advisoryType: {
    fontSize: 11,
    opacity: 0.7,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  advisoryMessage: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  advisoryDate: {
    fontSize: 12,
    opacity: 0.5,
  },
});
