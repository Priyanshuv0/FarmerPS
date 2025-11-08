import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Modal } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Farm, Activity, ActivityType } from '@/types/database';
import { Plus, Calendar, Droplet, Sprout, Bug, Wheat } from 'lucide-react-native';

export default function ActivitiesScreen() {
  const { profile } = useAuth();
  const { themeColors } = useTheme();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [activityType, setActivityType] = useState<ActivityType>('sowing');
  const [description, setDescription] = useState('');
  const [cropName, setCropName] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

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
      loadActivities(farmData.id);
    }
  };

  const loadActivities = async (farmId: string) => {
    const { data } = await supabase
      .from('activities')
      .select('*')
      .eq('farm_id', farmId)
      .order('created_at', { ascending: false });

    if (data) setActivities(data);
  };

  const handleAddActivity = async () => {
    if (!farm || !description) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('activities').insert({
        farm_id: farm.id,
        activity_type: activityType,
        description,
        crop_name: cropName || null,
        notes: notes || null,
        voice_input: false,
      });

      if (error) throw error;

      setShowModal(false);
      setDescription('');
      setCropName('');
      setNotes('');
      loadActivities(farm.id);
    } catch (err) {
      console.error('Error adding activity:', err);
    } finally {
      setLoading(false);
    }
  };

  const activityTypes: { type: ActivityType; label: string; icon: any }[] = [
    { type: 'sowing', label: 'Sowing', icon: Sprout },
    { type: 'irrigation', label: 'Irrigation', icon: Droplet },
    { type: 'fertilizer', label: 'Fertilizer', icon: Wheat },
    { type: 'pesticide', label: 'Pesticide', icon: Bug },
    { type: 'harvest', label: 'Harvest', icon: Wheat },
    { type: 'pest_observation', label: 'Pest Observation', icon: Bug },
  ];

  const getActivityIcon = (type: ActivityType) => {
    const activity = activityTypes.find((a) => a.type === type);
    return activity ? activity.icon : Calendar;
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: themeColors.text }]}>Activity Log</Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: themeColors.primary }]}
            onPress={() => setShowModal(true)}
          >
            <Plus size={24} color={themeColors.primary === '#FFD700' ? '#2C3E50' : '#FFFFFF'} />
          </TouchableOpacity>
        </View>

        {activities.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: themeColors.card }]}>
            <Calendar size={48} color={themeColors.text} />
            <Text style={[styles.emptyText, { color: themeColors.text }]}>
              No activities logged yet
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.text }]}>
              Start tracking your farming activities
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {activities.map((activity) => {
              const Icon = getActivityIcon(activity.activity_type);
              return (
                <View key={activity.id} style={[styles.activityCard, { backgroundColor: themeColors.card }]}>
                  <View style={styles.activityHeader}>
                    <View style={[styles.iconCircle, { backgroundColor: themeColors.primary + '20' }]}>
                      <Icon size={24} color={themeColors.primary} />
                    </View>
                    <View style={styles.activityInfo}>
                      <Text style={[styles.activityType, { color: themeColors.text }]}>
                        {activity.activity_type.replace('_', ' ').toUpperCase()}
                      </Text>
                      <Text style={[styles.activityDate, { color: themeColors.text }]}>
                        {new Date(activity.date).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.activityDescription, { color: themeColors.text }]}>
                    {activity.description}
                  </Text>
                  {activity.crop_name && (
                    <Text style={[styles.activityCrop, { color: themeColors.text }]}>
                      Crop: {activity.crop_name}
                    </Text>
                  )}
                  {activity.notes && (
                    <Text style={[styles.activityNotes, { color: themeColors.text }]}>
                      {activity.notes}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.card }]}>
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>Log Activity</Text>

            <Text style={[styles.label, { color: themeColors.text }]}>Activity Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
              {activityTypes.map((type) => (
                <TouchableOpacity
                  key={type.type}
                  style={[
                    styles.typeButton,
                    activityType === type.type && { backgroundColor: themeColors.primary },
                  ]}
                  onPress={() => setActivityType(type.type)}
                >
                  <Text
                    style={[
                      styles.typeText,
                      activityType === type.type && styles.typeTextActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.label, { color: themeColors.text }]}>Description</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background }]}
              placeholder="What did you do?"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Text style={[styles.label, { color: themeColors.text }]}>Crop Name (Optional)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background }]}
              placeholder="e.g., Rice, Wheat"
              value={cropName}
              onChangeText={setCropName}
            />

            <Text style={[styles.label, { color: themeColors.text }]}>Notes (Optional)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background }]}
              placeholder="Additional details"
              value={notes}
              onChangeText={setNotes}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: themeColors.primary }]}
                onPress={handleAddActivity}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.saveButtonText,
                    { color: themeColors.primary === '#FFD700' ? '#2C3E50' : '#FFFFFF' },
                  ]}
                >
                  {loading ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    margin: 16,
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
    padding: 16,
    gap: 12,
  },
  activityCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityHeader: {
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
  activityInfo: {
    flex: 1,
  },
  activityType: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  activityDate: {
    fontSize: 12,
    opacity: 0.7,
  },
  activityDescription: {
    fontSize: 14,
    marginBottom: 8,
  },
  activityCrop: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityNotes: {
    fontSize: 12,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  typeScroll: {
    marginBottom: 12,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#F0F0F0',
  },
  typeText: {
    fontSize: 14,
    color: '#2C3E50',
  },
  typeTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  input: {
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#2C3E50',
    fontWeight: '600',
  },
  saveButtonText: {
    fontWeight: '600',
  },
});
