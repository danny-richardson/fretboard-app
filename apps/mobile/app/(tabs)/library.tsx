import { useState } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity, Modal,
  ActivityIndicator, Image, Alert, SafeAreaView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { libraryApi, songsApi, spotifyApi } from '../../lib/api';
import type { SpotifyTrackResult, LibraryEntry } from '../../lib/api';
import ScoreRing from '../../components/ScoreRing';

const STATUS_CONFIG = {
  discovered: { label: 'Discovered', color: '#6b7280', bg: 'rgba(107,114,128,0.15)', icon: '◎' },
  learning:   { label: 'Learning',   color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  icon: '◐' },
  playable:   { label: 'Playable',   color: '#3b82f6', bg: 'rgba(59,130,246,0.15)',  icon: '◑' },
  mastered:   { label: 'Mastered',   color: '#10b981', bg: 'rgba(16,185,129,0.15)',  icon: '●' },
} as const;

export default function LibraryScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SpotifyTrackResult[]>([]);
  const [searching, setSearching] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['library'],
    queryFn: () => libraryApi.list(),
  });

  const addMutation = useMutation({
    mutationFn: async (track: SpotifyTrackResult) => {
      const { song } = await songsApi.add({ spotifyTrackId: track.spotifyTrackId });
      return libraryApi.add(song.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      setSearchOpen(false);
      setSearchQuery('');
      setSearchResults([]);
    },
    onError: (err: Error) => Alert.alert('Error', err.message),
  });

  async function handleSearch() {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const { tracks } = await spotifyApi.search(searchQuery);
      setSearchResults(tracks);
    } catch {
      Alert.alert('Error', 'Search failed. Check your connection.');
    } finally {
      setSearching(false);
    }
  }

  const library = data?.library ?? [];
  const masteredCount = library.filter((e) => e.user_songs.status === 'mastered').length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0d0d0f' }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <Text style={{
            fontFamily: Platform.OS === 'web' ? "'Playfair Display', serif" : undefined,
            fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: -0.5,
          }}>My Songs</Text>
          <Text style={{ color: '#636366', fontSize: 13, marginTop: 2 }}>
            {library.length} songs · {masteredCount} mastered
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setSearchOpen(true)}
          style={{ backgroundColor: 'rgba(201,169,110,0.12)', borderWidth: 1, borderColor: 'rgba(201,169,110,0.3)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 }}
        >
          <Text style={{ color: '#c9a96e', fontWeight: '600', fontSize: 13 }}>+ Add Song</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#c9a96e" style={{ marginTop: 40 }} />
      ) : library.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🎸</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 8 }}>Start Your Library</Text>
          <Text style={{ color: '#636366', textAlign: 'center', lineHeight: 22 }}>
            Tap + Add Song to search Spotify and add your first song.
          </Text>
        </View>
      ) : (
        <FlatList
          data={library}
          keyExtractor={(item) => item.user_songs.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 4 }}
          renderItem={({ item }) => (
            <SongCard entry={item} onPress={() => router.push(`/song/${item.songs.id}`)} />
          )}
        />
      )}

      {/* Search Modal */}
      <Modal visible={searchOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={{ flex: 1, backgroundColor: '#0d0d0f', paddingHorizontal: 16, paddingTop: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TextInput
              style={{
                flex: 1, backgroundColor: '#1e1e20', color: '#fff', borderRadius: 12,
                paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, marginRight: 12,
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
              }}
              placeholder="Search Spotify..."
              placeholderTextColor="#636366"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              autoFocus
            />
            <TouchableOpacity onPress={() => { setSearchOpen(false); setSearchResults([]); }}>
              <Text style={{ color: '#c9a96e', fontSize: 15, fontWeight: '500' }}>Cancel</Text>
            </TouchableOpacity>
          </View>

          {searching && <ActivityIndicator color="#c9a96e" />}

          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.spotifyTrackId}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => addMutation.mutate(item)}
                style={{
                  flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e1e20',
                  borderRadius: 12, padding: 12, marginBottom: 8,
                  borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                  opacity: addMutation.isPending ? 0.6 : 1,
                }}
                disabled={addMutation.isPending}
              >
                {item.albumArtUrl ? (
                  <Image source={{ uri: item.albumArtUrl }} style={{ width: 52, height: 52, borderRadius: 8, marginRight: 12 }} />
                ) : (
                  <View style={{ width: 52, height: 52, borderRadius: 8, marginRight: 12, backgroundColor: '#2c2c2e', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 22 }}>🎵</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }} numberOfLines={1}>{item.title}</Text>
                  <Text style={{ color: '#636366', fontSize: 13, marginTop: 2 }} numberOfLines={1}>{item.artist}</Text>
                </View>
                <View style={{ backgroundColor: 'rgba(201,169,110,0.12)', borderWidth: 1, borderColor: 'rgba(201,169,110,0.3)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Text style={{ color: '#c9a96e', fontWeight: '700', fontSize: 16 }}>+</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function SongCard({ entry, onPress }: { entry: LibraryEntry; onPress: () => void }) {
  const { songs: song, user_songs: userSong } = entry;
  const cfg = STATUS_CONFIG[userSong.status ?? 'discovered'];

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e1e20',
        borderRadius: 14, padding: 14, marginBottom: 10,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      {/* Album art */}
      {song.albumArtUrl ? (
        <Image source={{ uri: song.albumArtUrl }} style={{ width: 58, height: 58, borderRadius: 10, marginRight: 14 }} />
      ) : (
        <View style={{ width: 58, height: 58, borderRadius: 10, marginRight: 14, backgroundColor: '#2c2c2e', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 26 }}>🎸</Text>
        </View>
      )}

      {/* Info */}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16, marginBottom: 2 }} numberOfLines={1}>{song.title}</Text>
        <Text style={{ color: '#636366', fontSize: 13, marginBottom: 8 }} numberOfLines={1}>{song.artist}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ backgroundColor: cfg.bg, borderWidth: 1, borderColor: cfg.color + '50', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ color: cfg.color, fontSize: 11, fontWeight: '600' }}>{cfg.icon} {cfg.label}</Text>
          </View>
          {(userSong.xpEarned ?? 0) > 0 && (
            <Text style={{ color: '#c9a96e', fontSize: 11, fontWeight: '600' }}>{userSong.xpEarned} XP</Text>
          )}
        </View>
      </View>

      {/* Mastery ring */}
      <View style={{ alignItems: 'center', marginLeft: 12 }}>
        <ScoreRing score={userSong.masteryScore ?? 0} size={44} strokeWidth={3} />
        <Text style={{ color: '#636366', fontSize: 10, marginTop: 2 }}>
          {userSong.masteryScore ?? 0}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
