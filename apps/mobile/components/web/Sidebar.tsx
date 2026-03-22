import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

const NAV_ITEMS = [
  { label: 'My Songs',  icon: '♬', segment: 'library'   },
  { label: 'Roadmap',   icon: '◈', segment: 'roadmap'   },
  { label: 'Chord Lab', icon: '⬡', segment: 'chords'    },
  { label: 'Metronome', icon: '◷', segment: 'metronome' },
  { label: 'Progress',  icon: '▦', segment: 'progress'  },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.sidebar}>
      <View style={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.endsWith(item.segment);
          return (
            <TouchableOpacity
              key={item.segment}
              onPress={() => router.push(`/(tabs)/${item.segment}` as any)}
              style={[styles.navItem, isActive && styles.navItemActive]}
            >
              <Text style={[styles.navIcon, isActive && styles.navIconActive]}>
                {item.icon}
              </Text>
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Weekly goal card */}
      <View style={styles.goalCard}>
        <Text style={styles.goalTitle}>WEEKLY GOAL</Text>
        <Text style={styles.goalCount}>4 / 5 sessions</Text>
        <View style={styles.goalBarTrack}>
          <View style={[styles.goalBarFill, { width: '80%' }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 190,
    backgroundColor: '#111113',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.06)',
    paddingTop: 20,
    paddingHorizontal: 12,
    paddingBottom: 16,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  nav: { gap: 2 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    marginBottom: 2,
  },
  navItemActive: {
    borderLeftColor: '#c9a96e',
    backgroundColor: 'rgba(201,169,110,0.08)',
  },
  navIcon:        { fontSize: 16, color: '#636366' },
  navIconActive:  { color: '#c9a96e' },
  navLabel:       { fontSize: 13, color: '#636366', fontWeight: '500' },
  navLabelActive: { color: '#fff', fontWeight: '600' },
  goalCard: {
    backgroundColor: '#1e1e20',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  goalTitle: { color: '#636366', fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' },
  goalCount: { color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 8 },
  goalBarTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 99 },
  goalBarFill:  { height: 4, backgroundColor: '#c9a96e', borderRadius: 99 },
});
