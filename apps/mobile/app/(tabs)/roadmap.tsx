import { ScrollView, View, Text, TouchableOpacity, SafeAreaView, Platform } from 'react-native';

const PATHS = [
  {
    color: '#10b981',
    name: 'Fingerpicking Mastery',
    description: 'Based on your library — develop independence and alternating thumb patterns.',
    songs: ['Dust in the Wind – Kansas', 'Babe I\'m Gonna Leave You – Led Zeppelin'],
  },
  {
    color: '#3b82f6',
    name: 'Solo Vocabulary',
    description: 'Expand your pentatonic lick library and build expressive lead lines.',
    songs: ['Sultans of Swing – Dire Straits', 'Pride & Joy – Stevie Ray Vaughan'],
  },
  {
    color: '#8b5cf6',
    name: 'Open Tuning Explorer',
    description: 'Unlock slide guitar and modal sounds with alternate tunings.',
    songs: ['Bad to the Bone – George Thorogood', 'Albatross – Fleetwood Mac'],
  },
  {
    color: '#f59e0b',
    name: 'Jazz Chord Colors',
    description: 'Add 7ths, 9ths, and extensions to your chord vocabulary.',
    songs: ['Autumn Leaves – Traditional', 'Fly Me To The Moon – Frank Sinatra'],
  },
];

export default function RoadmapScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0d0d0f' }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={{ color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: -0.5, marginBottom: 4 }}>
          Your Roadmap
        </Text>
        <Text style={{ color: '#636366', fontSize: 14, marginBottom: 24 }}>
          AI-recommended next songs based on your skill gaps and musical taste
        </Text>

        {/* 2×2 grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
          {PATHS.map((path) => (
            <PathCard key={path.name} path={path} />
          ))}
        </View>

        {/* Weekly AI Insight */}
        <View style={{
          backgroundColor: '#1e1e20',
          borderRadius: 16,
          padding: 18,
          borderWidth: 1,
          borderColor: 'rgba(201,169,110,0.2)',
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <Text style={{ fontSize: 14 }}>🧠</Text>
            <Text style={{ color: '#c9a96e', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' }}>
              Weekly AI Insight
            </Text>
          </View>
          <Text style={{ color: '#fff', fontSize: 14, lineHeight: 22, color: 'rgba(255,255,255,0.8)' } as any}>
            Add more songs to your library and log practice sessions to unlock personalized AI-generated insights about your playing patterns and skill gaps.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PathCard({ path }: { path: typeof PATHS[0] }) {
  const cardWidth = Platform.OS === 'web' ? ('calc(50% - 7px)' as any) : '100%';

  return (
    <View style={{
      width: cardWidth,
      backgroundColor: '#1e1e20',
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.06)',
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: path.color }} />
        <Text style={{ color: path.color, fontWeight: '700', fontSize: 13 }}>{path.name}</Text>
      </View>
      <Text style={{ color: '#636366', fontSize: 12, lineHeight: 18, marginBottom: 14 }}>
        {path.description}
      </Text>
      {path.songs.map((song) => (
        <View key={song} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ color: '#a1a1a6', fontSize: 12, flex: 1 }} numberOfLines={1}>
            ♩ {song}
          </Text>
          <TouchableOpacity style={{
            backgroundColor: 'rgba(201,169,110,0.1)',
            borderWidth: 1,
            borderColor: 'rgba(201,169,110,0.3)',
            borderRadius: 6,
            paddingHorizontal: 8,
            paddingVertical: 3,
            marginLeft: 8,
          }}>
            <Text style={{ color: '#c9a96e', fontSize: 11, fontWeight: '600' }}>Add</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}
