import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { useAuth } from '../../ctx/AuthContext';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useFocusEffect } from 'expo-router';

interface Profile {
  id: string;
  email: string;
  emergency_name: string | null;
  emergency_email: string | null;
  checkin_period_hours: number | null;
  last_checkin_at: string | null;
  status: string | null;
}

const CHECKIN_PERIODS = [1, 24, 48, 72]; // Hours

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyEmail, setEmergencyEmail] = useState('');
  const [checkinPeriod, setCheckinPeriod] = useState<number>(24);

  const fetchProfile = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        Alert.alert('Error', 'Failed to load profile');
      } else {
        setProfile(data);
        setEmergencyName(data.emergency_name || '');
        setEmergencyEmail(data.emergency_email || '');
        setCheckinPeriod(data.checkin_period_hours || 24);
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
      fetchProfile();
    }, [fetchProfile])
  );

  const handleSave = async () => {
    if (!user) return;

    // Basic validation
    if (emergencyEmail && !emergencyEmail.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          emergency_name: emergencyName || null,
          emergency_email: emergencyEmail || null,
          checkin_period_hours: checkinPeriod,
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating profile:', error);
        Alert.alert('Error', 'Failed to save settings');
      } else {
        setProfile({
          ...profile!,
          emergency_name: emergencyName || null,
          emergency_email: emergencyEmail || null,
          checkin_period_hours: checkinPeriod,
        });
        Alert.alert('Success', 'Configuration saved successfully!');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/');
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <Text style={styles.header}>Settings</Text>

      {/* Account Info Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>ACCOUNT</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>User ID</Text>
          <Text style={[styles.infoValue, styles.infoValueSmall]}>{user?.id}</Text>
        </View>
      </View>

      {/* Emergency Contact Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>EMERGENCY CONTACT</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Contact Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter name"
            placeholderTextColor="#86868b"
            value={emergencyName}
            onChangeText={setEmergencyName}
          />
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Contact Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter email"
            placeholderTextColor="#86868b"
            value={emergencyEmail}
            onChangeText={setEmergencyEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
        </View>
      </View>

      {/* Check-in Period Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>CHECK-IN PERIOD</Text>
        <View style={styles.periodContainer}>
          {CHECKIN_PERIODS.map((hours) => (
            <TouchableOpacity
              key={hours}
              style={[
                styles.periodButton,
                checkinPeriod === hours && styles.periodButtonActive,
              ]}
              onPress={() => setCheckinPeriod(hours)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  checkinPeriod === hours && styles.periodButtonTextActive,
                ]}
              >
                {hours}h
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, saving && styles.buttonDisabled]}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.8}
      >
        {saving ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.saveButtonText}>Save Configuration</Text>
        )}
      </TouchableOpacity>

      {/* Sign Out Button */}
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={handleSignOut}
        activeOpacity={0.7}
      >
        <Text style={styles.signOutButtonText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Pure white background
  },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  header: {
    fontSize: 48,
    fontWeight: '800', // Big, bold
    color: '#000000', // Black
    marginBottom: 32,
  },
  card: {
    backgroundColor: '#F5F5F7', // Soft gray container
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4A4A4A', // Dark gray
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 20,
  },
  infoRow: {
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4A4A4A', // Dark gray
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 20,
    fontWeight: '600', // Semi-bold
    color: '#000000', // Black
  },
  infoValueSmall: {
    fontSize: 14,
    fontFamily: 'monospace',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4A4A4A', // Dark gray
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  input: {
    fontSize: 20,
    fontWeight: '600', // Large, semi-bold
    color: '#000000', // Black
    padding: 0,
  },
  periodContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  periodButton: {
    minWidth: 80,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  periodButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#86868b', // Gray
  },
  periodButtonTextActive: {
    color: '#000000', // Black when active
  },
  saveButton: {
    backgroundColor: '#000000', // Black background
    borderRadius: 30, // Pill shape
    paddingVertical: 16,
    marginTop: 8,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  saveButtonText: {
    color: '#FFFFFF', // White text
    fontSize: 18,
    fontWeight: '600',
  },
  signOutButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutButtonText: {
    color: '#DC2626', // Soft red
    fontSize: 17,
    fontWeight: '500',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
