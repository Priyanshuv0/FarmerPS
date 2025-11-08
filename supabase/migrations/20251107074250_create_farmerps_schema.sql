/*
  # FarmerPS Database Schema

  ## Overview
  Creates the complete database schema for the FarmerPS AI-powered farming assistant application.

  ## 1. New Tables

  ### `farmer_profiles`
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - Links to auth.users
  - `phone_number` (text) - Contact number
  - `preferred_language` (text) - Language choice: english, hindi, telugu, malayalam
  - `theme_preference` (text) - Theme: default or premium
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `farms`
  - `id` (uuid, primary key) - Unique identifier
  - `farmer_id` (uuid, foreign key) - Links to farmer_profiles
  - `area_in_acres` (numeric) - Farm size
  - `location` (text) - Geographic location
  - `latitude` (numeric) - GPS latitude
  - `longitude` (numeric) - GPS longitude
  - `soil_type` (text) - Soil classification
  - `irrigation_type` (text) - Irrigation method
  - `main_crops` (text[]) - Array of primary crops
  - `created_at` (timestamptz) - Farm registration date
  - `updated_at` (timestamptz) - Last update timestamp

  ### `activities`
  - `id` (uuid, primary key) - Unique identifier
  - `farm_id` (uuid, foreign key) - Links to farms
  - `activity_type` (text) - Type: sowing, irrigation, fertilizer, pesticide, harvest, pest_observation
  - `description` (text) - Activity details
  - `crop_name` (text) - Related crop
  - `date` (date) - Activity date
  - `notes` (text) - Additional notes
  - `voice_input` (boolean) - Whether logged via voice
  - `created_at` (timestamptz) - Log timestamp

  ### `premium_subscriptions`
  - `id` (uuid, primary key) - Unique identifier
  - `farmer_id` (uuid, foreign key) - Links to farmer_profiles
  - `subscription_start` (timestamptz) - Start date
  - `subscription_end` (timestamptz) - End date (365 days)
  - `amount_paid` (numeric) - Payment amount (1000 INR)
  - `payment_status` (text) - Status: pending, completed, expired
  - `transaction_id` (text) - Payment transaction reference
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Subscription creation date

  ### `advisories`
  - `id` (uuid, primary key) - Unique identifier
  - `farm_id` (uuid, foreign key) - Links to farms
  - `advisory_type` (text) - Type: weather, pest, irrigation, fertilizer, market
  - `title` (text) - Advisory headline
  - `message` (text) - Advisory content
  - `priority` (text) - Priority: low, medium, high, urgent
  - `is_read` (boolean) - Read status
  - `created_at` (timestamptz) - Advisory generation timestamp

  ### `reminders`
  - `id` (uuid, primary key) - Unique identifier
  - `farm_id` (uuid, foreign key) - Links to farms
  - `reminder_type` (text) - Type: crop_operation, scheme_deadline, market_price
  - `title` (text) - Reminder headline
  - `message` (text) - Reminder details
  - `scheduled_for` (timestamptz) - Scheduled time
  - `is_completed` (boolean) - Completion status
  - `created_at` (timestamptz) - Reminder creation timestamp

  ## 2. Security
  - Enable Row Level Security (RLS) on all tables
  - Create policies for authenticated users to manage their own data
  - Farmers can only access their own profiles, farms, activities, and subscriptions
  - Advisories and reminders are readable by farm owners only

  ## 3. Important Notes
  - All timestamps use timestamptz for timezone awareness
  - Default values ensure data integrity
  - Foreign key constraints maintain referential integrity
  - RLS policies are restrictive by default for data security
*/

-- Create farmer_profiles table
CREATE TABLE IF NOT EXISTS farmer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  phone_number text,
  preferred_language text DEFAULT 'english' CHECK (preferred_language IN ('english', 'hindi', 'telugu', 'malayalam')),
  theme_preference text DEFAULT 'default' CHECK (theme_preference IN ('default', 'premium')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create farms table
CREATE TABLE IF NOT EXISTS farms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id uuid REFERENCES farmer_profiles(id) ON DELETE CASCADE NOT NULL,
  area_in_acres numeric NOT NULL CHECK (area_in_acres > 0),
  location text NOT NULL,
  latitude numeric,
  longitude numeric,
  soil_type text,
  irrigation_type text,
  main_crops text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id uuid REFERENCES farms(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL CHECK (activity_type IN ('sowing', 'irrigation', 'fertilizer', 'pesticide', 'harvest', 'pest_observation')),
  description text NOT NULL,
  crop_name text,
  date date NOT NULL DEFAULT CURRENT_DATE,
  notes text,
  voice_input boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create premium_subscriptions table
CREATE TABLE IF NOT EXISTS premium_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id uuid REFERENCES farmer_profiles(id) ON DELETE CASCADE NOT NULL,
  subscription_start timestamptz DEFAULT now(),
  subscription_end timestamptz NOT NULL,
  amount_paid numeric DEFAULT 1000 CHECK (amount_paid > 0),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'expired')),
  transaction_id text,
  is_active boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create advisories table
CREATE TABLE IF NOT EXISTS advisories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id uuid REFERENCES farms(id) ON DELETE CASCADE NOT NULL,
  advisory_type text NOT NULL CHECK (advisory_type IN ('weather', 'pest', 'irrigation', 'fertilizer', 'market')),
  title text NOT NULL,
  message text NOT NULL,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create reminders table
CREATE TABLE IF NOT EXISTS reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id uuid REFERENCES farms(id) ON DELETE CASCADE NOT NULL,
  reminder_type text NOT NULL CHECK (reminder_type IN ('crop_operation', 'scheme_deadline', 'market_price')),
  title text NOT NULL,
  message text NOT NULL,
  scheduled_for timestamptz NOT NULL,
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE premium_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE advisories ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

-- RLS Policies for farmer_profiles
CREATE POLICY "Users can view own profile"
  ON farmer_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON farmer_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON farmer_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile"
  ON farmer_profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for farms
CREATE POLICY "Farmers can view own farms"
  ON farms FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = farms.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can insert own farms"
  ON farms FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = farms.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can update own farms"
  ON farms FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = farms.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = farms.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can delete own farms"
  ON farms FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = farms.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

-- RLS Policies for activities
CREATE POLICY "Farmers can view own activities"
  ON activities FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = activities.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can insert own activities"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = activities.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can update own activities"
  ON activities FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = activities.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = activities.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can delete own activities"
  ON activities FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = activities.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

-- RLS Policies for premium_subscriptions
CREATE POLICY "Farmers can view own subscriptions"
  ON premium_subscriptions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = premium_subscriptions.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can insert own subscriptions"
  ON premium_subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = premium_subscriptions.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can update own subscriptions"
  ON premium_subscriptions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = premium_subscriptions.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farmer_profiles
      WHERE farmer_profiles.id = premium_subscriptions.farmer_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

-- RLS Policies for advisories
CREATE POLICY "Farmers can view own advisories"
  ON advisories FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = advisories.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can update own advisories"
  ON advisories FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = advisories.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = advisories.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

-- RLS Policies for reminders
CREATE POLICY "Farmers can view own reminders"
  ON reminders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = reminders.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Farmers can update own reminders"
  ON reminders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = reminders.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM farms
      JOIN farmer_profiles ON farms.farmer_id = farmer_profiles.id
      WHERE farms.id = reminders.farm_id
      AND farmer_profiles.user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_farmer_profiles_user_id ON farmer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_farms_farmer_id ON farms(farmer_id);
CREATE INDEX IF NOT EXISTS idx_activities_farm_id ON activities(farm_id);
CREATE INDEX IF NOT EXISTS idx_premium_subscriptions_farmer_id ON premium_subscriptions(farmer_id);
CREATE INDEX IF NOT EXISTS idx_advisories_farm_id ON advisories(farm_id);
CREATE INDEX IF NOT EXISTS idx_reminders_farm_id ON reminders(farm_id);
CREATE INDEX IF NOT EXISTS idx_reminders_scheduled_for ON reminders(scheduled_for);