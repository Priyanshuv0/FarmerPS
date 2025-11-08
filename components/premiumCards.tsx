import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Camera, Brain, Sprout, TrendingUp } from 'lucide-react-native';

interface PremiumCardProps {
  icon: any;
  title: string;
  description: string;
  onPress: () => void;
  themeColors: any;
}

function PremiumCard({ icon: Icon, title, description, onPress, themeColors }: PremiumCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: themeColors.card }]}
      onPress={onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: themeColors.primary + '20' }]}>
        <Icon size={32} color={themeColors.primary} />
      </View>
      <Text style={[styles.cardTitle, { color: themeColors.text }]}>{title}</Text>
      <Text style={[styles.cardDescription, { color: themeColors.text }]}>{description}</Text>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: themeColors.primary }]}
        onPress={onPress}
      >
        <Text
          style={[
            styles.actionButtonText,
            { color: themeColors.primary === '#FFD700' ? '#2C3E50' : '#FFFFFF' },
          ]}
        >
          Try Now
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

interface PremiumCardsProps {
  themeColors: any;
}

export function PremiumCards({ themeColors }: PremiumCardsProps) {
  const cards = [
    {
      icon: Camera,
      title: 'Image-based Breed Recognition',
      description: 'Identify cattle and buffalo breeds instantly using AI-powered image recognition',
      action: () => console.log('Breed Recognition'),
    },
    {
      icon: Brain,
      title: 'Smart Crop Advisory System',
      description:
        'Get personalized farming advice tailored for small and marginal farmers based on your land',
      action: () => console.log('Crop Advisory'),
    },
    {
      icon: Sprout,
      title: 'AI-Based Crop Recommendation',
      description:
        'Receive intelligent crop suggestions based on soil, climate, and market conditions',
      action: () => console.log('Crop Recommendation'),
    },
    {
      icon: TrendingUp,
      title: 'Crop Yield Prediction',
      description:
        'Predict and optimize your crop yields using advanced AI algorithms and historical data',
      action: () => console.log('Yield Prediction'),
    },
  ];

  return (
    <View style={styles.container}>
      {cards.map((card, index) => (
        <PremiumCard
          key={index}
          icon={card.icon}
          title={card.title}
          description={card.description}
          onPress={card.action}
          themeColors={themeColors}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    padding: 16,
  },
  card: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 22,
  },
  cardDescription: {
    fontSize: 12,
    opacity: 0.8,
    marginBottom: 16,
    lineHeight: 18,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
