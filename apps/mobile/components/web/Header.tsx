import { View, Text, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';

function xpForLevel(level: number): number {
  if (level <= 5) return level * 500;
  if (level <= 10) return 2500 + (level - 5) * 1000;
  if (level <= 20) return 7500 + (level - 10) * 1250;
  if (level <= 35) return 20000 + (level - 20) * 2000;
  if (level <= 50) return 50000 + (level - 35) * 3333;
  return 100000;
}

export default function Header() {
  const session = useAuthStore((s) => s.session);
  const { data } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => usersApi.me(),
  });

  const profile = data?.user;
  const email = session?.user?.email ?? '';
  const initial = (profile?.displayName ?? email ?? 'U')[0]?.toUpperCase() ?? 'U';

  const levelXpStart = profile ? xpForLevel(profile.level - 1) : 0;
  const levelXpEnd   = profile ? xpForLevel(profile.level) : 500;
  const xpInLevel    = profile ? Math.max(0, profile.totalXp - levelXpStart) : 0;
  const xpNeeded     = levelXpEnd - levelXpStart;

  return (
    <View style={styles.header}>
      <Text style={styles.logo}>
        fret<Text style={styles.logoGold}>board</Text>
      </Text>

      <View style={styles.right}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>STREAK 🔥 {profile?.currentStreak ?? 0}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            LEVEL {profile?.level ?? 1} · {xpInLevel}/{xpNeeded} XP
          </Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    backgroundColor: '#0d0d0f',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  logo: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    fontFamily: "'Playfair Display', serif",
  } as any,
  logoGold: { color: '#c9a96e' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: {
    backgroundColor: 'rgba(201,169,110,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { color: '#c9a96e', fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#c9a96e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#0d0d0f', fontWeight: '800', fontSize: 14 },
});
