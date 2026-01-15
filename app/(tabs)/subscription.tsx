import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useSubscription } from '../../ctx/SubscriptionContext';

const features = [
  {
    title: 'Digital Vault (Di thư số)',
    description:
      'Securely store and auto-send passwords, private notes, or financial details only after the timer expires.',
    icon: 'lock',
  },
  {
    title: 'Guaranteed Delivery',
    description: 'Priority Email & SMS alerts (Simulated for now) to multiple contacts.',
    icon: 'send',
  },
  {
    title: 'Flexible Check-ins',
    description: 'Customize your timer from 1 hour to 30 days.',
    icon: 'clock',
  },
];

export default function SubscriptionScreen() {
  const { isPro, buySubscription, restorePurchases } = useSubscription();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {isPro ? (
          <>
            <Text style={styles.title}>Your Plan</Text>
            <Text style={styles.subtitle}>Thank you for protecting your loved ones.</Text>

            <View style={styles.membershipCard}>
              <Text style={styles.cardTitle}>Pro Active</Text>
              <Text style={styles.cardSubtitle}>Full Protection Enabled</Text>
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => Alert.alert('Manage', 'Manage Subscription coming soon.')}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Manage Subscription</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => Alert.alert('Cancel', 'Cancellation flow coming soon.')}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.title}>Invest in Peace of Mind</Text>
            <Text style={styles.subtitle}>
              Ensure your loved ones are cared for, even when you are gone.
            </Text>

            <View style={styles.featureList}>
              {features.map((feature) => (
                <View key={feature.title} style={styles.featureItem}>
                  <View style={styles.featureIcon}>
                    <Feather name={feature.icon as keyof typeof Feather.glyphMap} size={18} color="#34C759" />
                  </View>
                  <View style={styles.featureText}>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureDescription}>{feature.description}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.pricingCard}>
              <Text style={styles.trialText}>7 Days Free Trial</Text>
              <Text style={styles.priceText}>10,000 VND / Month</Text>
              <Text style={styles.priceSubtitle}>Less than a cup of coffee.</Text>
              <Text style={styles.cancelText}>Cancel anytime.</Text>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={buySubscription} activeOpacity={0.8}>
              <Text style={styles.primaryButtonText}>Start Free Trial Now</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={restorePurchases} activeOpacity={0.8}>
              <Text style={styles.restoreText}>Restore Purchase</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#8E8E93',
    marginBottom: 24,
  },
  membershipCard: {
    borderRadius: 18,
    paddingVertical: 28,
    paddingHorizontal: 24,
    backgroundColor: '#D1FAE5',
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#065F46',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#065F46',
  },
  featureList: {
    gap: 16,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F7F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: '#6B7280',
  },
  pricingCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F2F2F7',
    backgroundColor: '#FFFFFF',
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 1,
  },
  trialText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759',
    marginBottom: 8,
  },
  priceText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  priceSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
  },
  cancelText: {
    fontSize: 13,
    color: '#8E8E93',
  },
  primaryButton: {
    backgroundColor: '#000000',
    borderRadius: 30,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#111111',
    fontSize: 15,
    fontWeight: '600',
  },
  restoreText: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
  },
});
