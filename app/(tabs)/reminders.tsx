import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Farm, Reminder } from '@/types/database';
import { Bell, Calendar, AlertCircle, TrendingUp } from 'lucide-react-native';

export default function RemindersScreen() {
  const { profile } = useAuth();
  const { themeColors } = useTheme();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);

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
      loadReminders(farmData.id);
    }
  };

  const loadReminders = async (farmId: string) => {
    const { data } = await supabase
      .from('reminders')
      .select('*')
      .eq('farm_id', farmId)
      .order('scheduled_for', { ascending: true });

    if (data) setReminders(data);
  };

  const getReminderIcon = (type: string) => {
    switch (type) {
      case 'crop_operation':
        return Calendar;
      case 'scheme_deadline':
        return AlertCircle;
      case 'market_price':
        return TrendingUp;
      default:
        return Bell;
    }
  };

  const toggleComplete = async (reminder: Reminder) => {
    await supabase
      .from('reminders')
      .update({ is_completed: !reminder.is_completed })
      .eq('id', reminder.id);

    if (farm) loadReminders(farm.id);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 0) return 'Overdue';
    if (diffDays <= 7) return `In ${diffDays} days`;
    return date.toLocaleDateString();
  };

  const upcomingReminders = reminders.filter((r) => !r.is_completed);
  const completedReminders = reminders.filter((r) => r.is_completed);

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: themeColors.text }]}>Reminders & Alerts</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Upcoming ({upcomingReminders.length})
          </Text>

          {upcomingReminders.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: themeColors.card }]}>
              <Bell size={48} color={themeColors.text} />
              <Text style={[styles.emptyText, { color: themeColors.text }]}>
                No upcoming reminders
              </Text>
              <Text style={[styles.emptySubtext, { color: themeColors.text }]}>
                You're all caught up!
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {upcomingReminders.map((reminder) => {
                const Icon = getReminderIcon(reminder.reminder_type);
                const isOverdue =
                  new Date(reminder.scheduled_for).getTime() < new Date().getTime();

                return (
                  <TouchableOpacity
                    key={reminder.id}
                    style={[
                      styles.reminderCard,
                      { backgroundColor: themeColors.card },
                      isOverdue && styles.overdueCard,
                    ]}
                    onPress={() => toggleComplete(reminder)}
                  >
                    <View style={styles.reminderHeader}>
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: themeColors.primary + '20' },
                        ]}
                      >
                        <Icon size={24} color={themeColors.primary} />
                      </View>
                      <View style={styles.reminderInfo}>
                        <Text style={[styles.reminderTitle, { color: themeColors.text }]}>
                          {reminder.title}
                        </Text>
                        <Text style={[styles.reminderType, { color: themeColors.text }]}>
                          {reminder.reminder_type.replace('_', ' ').toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.dateContainer}>
                        <Text
                          style={[
                            styles.dateText,
                            { color: isOverdue ? '#E74C3C' : themeColors.text },
                          ]}
                        >
                          {formatDate(reminder.scheduled_for)}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.reminderMessage, { color: themeColors.text }]}>
                      {reminder.message}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {completedReminders.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Completed ({completedReminders.length})
            </Text>
            <View style={styles.list}>
              {completedReminders.map((reminder) => {
                const Icon = getReminderIcon(reminder.reminder_type);
                return (
                  <TouchableOpacity
                    key={reminder.id}
                    style={[
                      styles.reminderCard,
                      { backgroundColor: themeColors.card },
                      styles.completedCard,
                    ]}
                    onPress={() => toggleComplete(reminder)}
                  >
                    <View style={styles.reminderHeader}>
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: '#95A5A6' + '20' },
                        ]}
                      >
                        <Icon size={24} color="#95A5A6" />
                      </View>
                      <View style={styles.reminderInfo}>
                        <Text
                          style={[
                            styles.reminderTitle,
                            { color: themeColors.text, opacity: 0.6 },
                          ]}
                        >
                          {reminder.title}
                        </Text>
                        <Text
                          style={[
                            styles.reminderType,
                            { color: themeColors.text, opacity: 0.6 },
                          ]}
                        >
                          {reminder.reminder_type.replace('_', ' ').toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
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
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  section: {
    padding: 16,
    paddingTop: 0,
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
  },
  list: {
    gap: 12,
  },
  reminderCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  overdueCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#E74C3C',
  },
  completedCard: {
    opacity: 0.6,
  },
  reminderHeader: {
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
  reminderInfo: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  reminderType: {
    fontSize: 11,
    opacity: 0.7,
  },
  dateContainer: {
    alignItems: 'flex-end',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
  },
  reminderMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
});
