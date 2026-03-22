import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../../lib/api';
import { supabase } from '../../lib/supabase';

const LEVEL_NAMES: Record<number, string> = {
  1: 'Open Chorder', 6: 'Rhythm Journeyman', 11: 'Chord Architect',
  21: 'Lead Explorer', 36: 'Fretboard Sage', 51: 'Tone Chaser',
};

function getLevelName(level: number): string {
  const tiers = [51, 36, 21, 11, 6, 1];
  for (const tier of tiers) {
    if (level >= tier) return LEVEL_NAMES[tier];
  }
  return 'Open Chorder';
}

function xpForLevel(level: number): number {
  if (level <= 5) return level * 500;
  if (level <= 10) return 2500 + (level - 5) * 1000;
  if (level <= 20) return 7500 + (level - 10) * 1250;
  if (level <= 35) return 20000 + (level - 20) * 2000;
  if (level <= 50) return 50000 + (level - 35) * 3333;
  return 100000;
}

export default function ProgressScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => usersApi.me(),
  });

  const user = data?.user;

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-[#0f0f0f] items-center justify-center" style={{ flex: 1, backgroundColor: '#0d0d0f' }}>
        <Text className="text-muted">Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!user) return null;

  const currentLevelXp = xpForLevel(user.level - 1);
  const nextLevelXp = xpForLevel(user.level);
  const progress = Math.min((user.totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp), 1);

  return (
    <SafeAreaView className="flex-1 bg-[#0f0f0f]" style={{ flex: 1, backgroundColor: '#0d0d0f' }}>
      <ScrollView className="flex-1 px-4 pt-4">
        <Text className="text-white text-2xl font-bold mb-6">Progress</Text>

        {/* Level card */}
        <View className="bg-card rounded-2xl p-5 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <View>
              <Text className="text-brand text-xs font-semibold uppercase tracking-wider">Level {user.level}</Text>
              <Text className="text-white text-xl font-bold">{getLevelName(user.level)}</Text>
            </View>
            <Text className="text-4xl">⭐</Text>
          </View>

          {/* XP bar */}
          <View className="bg-surface rounded-full h-2 mb-2">
            <View
              className="bg-brand h-2 rounded-full"
              style={{ width: `${progress * 100}%` }}
            />
          </View>
          <Text className="text-muted text-xs">
            {user.totalXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP to Level {user.level + 1}
          </Text>
        </View>

        {/* Streak card */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 bg-card rounded-2xl p-4 items-center">
            <Text className="text-3xl mb-1">🔥</Text>
            <Text className="text-white text-2xl font-bold">{user.currentStreak}</Text>
            <Text className="text-muted text-xs">Day Streak</Text>
          </View>
          <View className="flex-1 bg-card rounded-2xl p-4 items-center">
            <Text className="text-3xl mb-1">🏆</Text>
            <Text className="text-white text-2xl font-bold">{user.longestStreak}</Text>
            <Text className="text-muted text-xs">Best Streak</Text>
          </View>
          <View className="flex-1 bg-card rounded-2xl p-4 items-center">
            <Text className="text-3xl mb-1">🛡️</Text>
            <Text className="text-white text-2xl font-bold">{user.streakRescueTokens}</Text>
            <Text className="text-muted text-xs">Rescue Tokens</Text>
          </View>
        </View>

        {/* Rescue token button */}
        {user.currentStreak > 0 && user.streakRescueTokens > 0 && (
          <TouchableOpacity
            onPress={() =>
              Alert.alert(
                'Use Rescue Token?',
                'This saves your streak if you missed yesterday. You have ' + user.streakRescueTokens + ' token(s).',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Use Token', onPress: () => usersApi.rescueStreak() },
                ],
              )
            }
            className="bg-card border border-yellow-500/30 rounded-xl py-3 items-center mb-6"
          >
            <Text className="text-yellow-400 font-medium">🛡️ Use Rescue Token</Text>
          </TouchableOpacity>
        )}

        {/* Sign out */}
        <TouchableOpacity
          onPress={handleSignOut}
          className="bg-card rounded-xl py-3 items-center mb-8"
        >
          <Text className="text-muted">Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
