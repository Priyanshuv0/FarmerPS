export type Language = 'english' | 'hindi' | 'telugu' | 'malayalam';
export type ThemePreference = 'default' | 'premium';
export type ActivityType = 'sowing' | 'irrigation' | 'fertilizer' | 'pesticide' | 'harvest' | 'pest_observation';
export type AdvisoryType = 'weather' | 'pest' | 'irrigation' | 'fertilizer' | 'market';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type ReminderType = 'crop_operation' | 'scheme_deadline' | 'market_price';
export type PaymentStatus = 'pending' | 'completed' | 'expired';

export interface FarmerProfile {
  id: string;
  user_id: string;
  phone_number?: string;
  preferred_language: Language;
  theme_preference: ThemePreference;
  created_at: string;
  updated_at: string;
}

export interface Farm {
  id: string;
  farmer_id: string;
  area_in_acres: number;
  location: string;
  latitude?: number;
  longitude?: number;
  soil_type?: string;
  irrigation_type?: string;
  main_crops: string[];
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  farm_id: string;
  activity_type: ActivityType;
  description: string;
  crop_name?: string;
  date: string;
  notes?: string;
  voice_input: boolean;
  created_at: string;
}

export interface PremiumSubscription {
  id: string;
  farmer_id: string;
  subscription_start: string;
  subscription_end: string;
  amount_paid: number;
  payment_status: PaymentStatus;
  transaction_id?: string;
  is_active: boolean;
  created_at: string;
}

export interface Advisory {
  id: string;
  farm_id: string;
  advisory_type: AdvisoryType;
  title: string;
  message: string;
  priority: Priority;
  is_read: boolean;
  created_at: string;
}

export interface Reminder {
  id: string;
  farm_id: string;
  reminder_type: ReminderType;
  title: string;
  message: string;
  scheduled_for: string;
  is_completed: boolean;
  created_at: string;
}
