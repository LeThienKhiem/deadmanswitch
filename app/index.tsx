import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSignUp() {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    
    if (error) {
      Alert.alert('Error', error.message);
      setLoading(false);
    } else {
      // Create profile in Supabase
      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            email: data.user.email,
            checkin_period_hours: 24,
            status: 'active',
          });

        if (profileError) {
          console.error('Error creating profile:', profileError);
        }
      }
      
      setLoading(false);
      router.replace('/(tabs)/home');
    }
  }

  async function handleSignIn() {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      Alert.alert('Error', error.message);
      setLoading(false);
    } else {
      setLoading(false);
      router.replace('/(tabs)/home');
    }
  }

  function handleGoogleLogin() {
    Alert.alert('Update', 'This feature is coming in the next version. Please use Email/Password.');
  }

  const isBusy = loading;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* Logo and Title Section */}
            <View style={styles.header}>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>Sign in to continue</Text>
            </View>
            
            {/* Form Section */}
            <View style={styles.form}>
              {/* Email Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#A1A1AA"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  editable={!loading}
                />
              </View>
              
              {/* Password Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#A1A1AA"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                  editable={!loading}
                />
              </View>

              {/* Sign In Button */}
              <TouchableOpacity
                style={[styles.primaryButton, isBusy && styles.buttonDisabled]}
                onPress={handleSignIn}
                disabled={isBusy}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.primaryButtonText}>Sign In</Text>
                )}
              </TouchableOpacity>

              <View style={styles.separatorRow}>
                <Text style={styles.separatorText}>or continue with</Text>
              </View>

              <TouchableOpacity
                style={[styles.googleButton, styles.googleButtonDisabled]}
                onPress={handleGoogleLogin}
                disabled={false}
                activeOpacity={0.8}
              >
                <View style={styles.googleButtonContent}>
                  <AntDesign name="google" size={18} color="#000000" />
                  <Text style={styles.googleButtonText}>Google Login (Coming Soon)</Text>
                </View>
              </TouchableOpacity>

              {/* Sign Up Button */}
              <TouchableOpacity
                style={[styles.secondaryButton, isBusy && styles.buttonDisabled]}
                onPress={handleSignUp}
                disabled={isBusy}
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryButtonText}>
                  New here? <Text style={styles.secondaryButtonAccent}>Create an account</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  form: {
    width: '100%',
    maxWidth: 400,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: '#8E8E93',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    marginLeft: 2,
  },
  input: {
    width: '100%',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#F2F2F7',
    color: '#111111',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#000000',
    borderRadius: 30,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  secondaryButton: {
    width: '100%',
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  separatorRow: {
    alignItems: 'center',
    marginBottom: 16,
  },
  separatorText: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '500',
  },
  googleButton: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    marginBottom: 8,
  },
  googleButtonDisabled: {
    backgroundColor: '#F5F5F7',
    opacity: 0.6,
  },
  googleButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  googleButtonText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#8E8E93',
    textAlign: 'center',
    fontWeight: '500',
    fontSize: 14,
  },
  secondaryButtonAccent: {
    color: '#000000',
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
