import { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, Animated, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../ctx/AuthContext';
import { supabase } from '../../lib/supabase';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSubscription } from '../../ctx/SubscriptionContext';

interface Profile {
  id: string;
  email: string;
  emergency_name: string | null;
  emergency_email: string | null;
  checkin_period_hours: number | null;
  last_checkin_at: string | null;
  status: string | null;
}

type Status = 'SAFE' | 'DANGER';

export default function HomeScreen() {
  const { user } = useAuth();
  const { isPro, loading: subscriptionLoading } = useSubscription();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [status, setStatus] = useState<Status>('SAFE');
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [pulseAnim] = useState(new Animated.Value(1));
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Start subtle pulse animation (breathing effect)
  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => {
      pulseAnimation.stop();
    };
  }, []);

  // Fetch profile data whenever screen comes into focus
  const fetchProfile = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        // If profile doesn't exist, create one
        if (error.code === 'PGRST116') {
          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              email: user.email,
              checkin_period_hours: 24,
              status: 'active',
            })
            .select()
            .single();

          if (insertError) {
            console.error('Error creating profile:', insertError);
            Alert.alert('Error', 'Failed to create profile');
          } else {
            setProfile(newProfile);
          }
        } else {
          console.error('Error fetching profile:', error);
          Alert.alert('Error', 'Failed to load profile');
        }
      } else {
        setProfile(data);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchProfile();

      return () => {
        // Cleanup: stop countdown when leaving screen
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }, [fetchProfile])
  );

  useEffect(() => {
    if (profile) {
      calculateStatus();
      startCountdown();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [profile]);

  const calculateStatus = () => {
    if (!profile || !profile.last_checkin_at || !profile.checkin_period_hours) {
      setStatus('DANGER');
      setTimeRemaining(0);
      return;
    }

    const lastCheckIn = new Date(profile.last_checkin_at);
    const now = new Date();
    const periodHours = profile.checkin_period_hours || 24;
    const periodMs = periodHours * 60 * 60 * 1000;
    const elapsed = now.getTime() - lastCheckIn.getTime();
    const remaining = periodMs - elapsed;

    if (remaining <= 0) {
      setStatus('DANGER');
      setTimeRemaining(0);
    } else {
      setStatus('SAFE');
      setTimeRemaining(Math.floor(remaining / 1000)); // Convert to seconds
    }
  };

  const startCountdown = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setStatus('DANGER');
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCheckIn = async () => {
    if (!user || !profile) return;
    if (isLocked) {
      Alert.alert('Upgrade to ensure safety', 'Unlock premium to use this feature.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Subscribe', onPress: () => router.push('/subscription') },
      ]);
      return;
    }

    setCheckingIn(true);
    try {
      const now = new Date().toISOString();
      const { error } = await supabase
        .from('profiles')
        .update({ last_checkin_at: now })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating check-in:', error);
        Alert.alert('Error', 'Failed to check in');
      } else {
        // Update local state
        const updatedProfile = {
          ...profile,
          last_checkin_at: now,
        };
        setProfile(updatedProfile);
        calculateStatus();
        startCountdown();
        Alert.alert('Success', 'Check-in recorded!');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setCheckingIn(false);
    }
  };

  const formatTime = (seconds: number): string => {
    if (seconds <= 0) return '00:00:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#34C759" />
      </View>
    );
  }

  const buttonBgColor = status === 'SAFE' ? '#E8F7F0' : '#FEE2E2'; // Soft Mint Green or Soft Rose
  const buttonTextColor = status === 'SAFE' ? '#16A34A' : '#DC2626'; // Dark Green or Dark Red
  const statusText = status === 'SAFE' ? 'You are safe' : 'Risk detected';

  const isLocked = !subscriptionLoading && !isPro;

  return (
    <SafeAreaView className="flex-1 bg-white" style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Check In</Text>
        </View>

        <Text style={styles.statusText}>{statusText}</Text>

        {status === 'SAFE' && (
          <View style={styles.statsCard}>
            <Text style={styles.statsLabel}>Time Remaining</Text>
            <Text style={styles.statsValue}>{formatTime(timeRemaining)}</Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Animated.View
            style={{
              transform: [{ scale: pulseAnim }],
            }}
          >
            <TouchableOpacity
              style={[styles.mainButton, { backgroundColor: buttonBgColor }]}
              onPress={handleCheckIn}
              disabled={checkingIn}
              activeOpacity={0.7}
            >
              {checkingIn ? (
                <ActivityIndicator size="large" color={buttonTextColor} />
              ) : (
                <Text style={[styles.buttonText, { color: buttonTextColor }]}>
                  I AM ALIVE
                </Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>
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
    paddingBottom: 24,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    letterSpacing: -0.2,
    paddingTop: 10,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '400',
    color: '#8E8E93',
    marginBottom: 20,
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F2F2F7',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 1,
  },
  statsLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  statsValue: {
    fontSize: 40,
    fontWeight: '300',
    color: '#000000',
    fontFamily: 'System',
    letterSpacing: 1,
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainButton: {
    width: 196,
    height: 196,
    borderRadius: 98,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
});
