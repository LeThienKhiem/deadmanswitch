import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSubscription } from '../ctx/SubscriptionContext';

const features = ['Unlimited Check-ins', 'Email & Notification Alerts', 'Cloud Backup'];

export default function PaywallScreen() {
  const { buySubscription, restorePurchases } = useSubscription();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Unlock Full Protection</Text>

        <View style={styles.features}>
          {features.map((feature) => (
            <View key={feature} style={styles.featureRow}>
              <Feather name="check" size={18} color="#34C759" />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        <View style={styles.pricingCard}>
          <Text style={styles.trialText}>7 Days Free Trial</Text>
          <Text style={styles.priceText}>10,000 VND / Month</Text>
          <Text style={styles.cancelText}>Cancel anytime.</Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={buySubscription} activeOpacity={0.8}>
          <Text style={styles.primaryButtonText}>Start Free Trial</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={restorePurchases} activeOpacity={0.8}>
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </TouchableOpacity>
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
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 24,
  },
  features: {
    gap: 14,
    marginBottom: 28,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 16,
    color: '#111111',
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
    fontSize: 14,
    color: '#34C759',
    fontWeight: '600',
    marginBottom: 6,
  },
  priceText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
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
  restoreText: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
  },
});
