import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'subscription:isPro';

type SubscriptionContextValue = {
  isPro: boolean;
  loading: boolean;
  buySubscription: () => Promise<void>;
  restorePurchases: () => Promise<void>;
};

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && isMounted) {
          setIsPro(stored === 'true');
        }
      } catch (error) {
        console.log('Subscription storage error:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  const buySubscription = async () => {
    setIsPro(true);
    await AsyncStorage.setItem(STORAGE_KEY, 'true');
    Alert.alert('Subscription Successful!', 'You have 7 days free.');
  };

  const restorePurchases = async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    setIsPro(stored === 'true');
  };

  const value = useMemo(
    () => ({
      isPro,
      loading,
      buySubscription,
      restorePurchases,
    }),
    [isPro, loading]
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}
