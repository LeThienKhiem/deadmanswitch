import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';
import { Heart } from 'lucide-react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      Alert.alert('Login Failed', error.message || 'An error occurred during login. Please try again.');
    } else {
      router.replace('/(tabs)/home');
    }
  };

  const handleSignUp = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      Alert.alert('Sign Up Failed', error.message || 'An error occurred during sign up. Please try again.');
      return;
    }

    // If sign up is successful, create profile and navigate
    if (data.user) {
      // Create profile in Supabase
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
        // Still navigate even if profile creation fails
      }

      setLoading(false);
      // Navigate to home screen
      router.replace('/(tabs)/home');
    } else {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 bg-slate-900 justify-center items-center p-4">
            {/* Logo and Title Section */}
            <View className="mb-12 items-center">
              <View className="mb-6">
                <Heart size={64} color="#22c55e" fill="#22c55e" />
              </View>
              <Text className="text-5xl font-bold mb-3 text-white">AppAlive</Text>
              <Text className="text-slate-400 text-lg text-center">Stay connected, stay safe</Text>
            </View>
            
            {/* Form Section */}
            <View className="w-full max-w-sm">
              {/* Email Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">Email</Text>
                <TextInput
                  className="w-full border-2 border-slate-700 rounded-xl px-5 py-4 text-base bg-slate-800 text-white"
                  placeholder="Enter your email"
                  placeholderTextColor="#64748b"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  editable={!loading}
                />
              </View>
              
              {/* Password Input */}
              <View className="mb-8">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">Password</Text>
                <TextInput
                  className="w-full border-2 border-slate-700 rounded-xl px-5 py-4 text-base bg-slate-800 text-white"
                  placeholder="Enter your password"
                  placeholderTextColor="#64748b"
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
                className="w-full bg-green-600 rounded-xl py-4 mb-4"
                onPress={handleSignIn}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text className="text-white text-center font-bold text-lg">Sign In</Text>
                )}
              </TouchableOpacity>

              {/* Sign Up Button */}
              <TouchableOpacity
                className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl py-4"
                onPress={handleSignUp}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text className="text-white text-center font-semibold text-lg">Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
