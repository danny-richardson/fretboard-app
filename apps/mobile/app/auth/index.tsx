import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Redirect } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';

export default function AuthScreen() {
  const session = useAuthStore((s) => s.session);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  if (session) return <Redirect href="/(tabs)/library" />;

  async function handleSubmit() {
    if (!email || !password) return;
    setLoading(true);
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        Alert.alert('Check your email', 'A confirmation link has been sent to your inbox.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: '#0d0d0f', justifyContent: 'center', paddingHorizontal: 36 }}
    >
      {/* Logo */}
      <View style={{ marginBottom: 48 }}>
        <Text style={{
          fontFamily: Platform.OS === 'web' ? "'Playfair Display', serif" : undefined,
          fontSize: 42,
          fontWeight: '900',
          color: '#fff',
          letterSpacing: -1,
          marginBottom: 6,
        }}>
          fret<Text style={{ color: '#c9a96e' }}>board</Text>
        </Text>
        <Text style={{ color: '#636366', fontSize: 15, lineHeight: 22 }}>
          Learn guitar through songs you love.
        </Text>
      </View>

      {/* Tab toggle */}
      <View style={{ flexDirection: 'row', backgroundColor: '#1e1e20', borderRadius: 12, padding: 4, marginBottom: 24 }}>
        {(['Sign In', 'Sign Up'] as const).map((label) => {
          const active = (label === 'Sign Up') === isSignUp;
          return (
            <TouchableOpacity
              key={label}
              onPress={() => setIsSignUp(label === 'Sign Up')}
              style={{
                flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9,
                backgroundColor: active ? '#c9a96e' : 'transparent',
              }}
            >
              <Text style={{ color: active ? '#0d0d0f' : '#636366', fontWeight: '600', fontSize: 14 }}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Inputs */}
      <TextInput
        style={{ backgroundColor: '#1e1e20', color: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 12, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}
        placeholder="Email"
        placeholderTextColor="#636366"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={{ backgroundColor: '#1e1e20', color: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 24, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}
        placeholder="Password"
        placeholderTextColor="#636366"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        onPress={handleSubmit}
        disabled={loading}
        style={{ backgroundColor: '#c9a96e', borderRadius: 12, paddingVertical: 16, alignItems: 'center' }}
      >
        <Text style={{ color: '#0d0d0f', fontWeight: '700', fontSize: 15 }}>
          {loading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
