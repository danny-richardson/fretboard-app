import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator,
  Modal, TextInput, Alert, SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { songsApi, libraryApi } from '../../lib/api';
import type { SongBlueprint, SongFingerprint, SongConnection } from '@fretboard/types';

// --- Tab content parser ---
type TabLine =
  | { kind: 'section'; text: string }
  | { kind: 'chords'; chords: string[] }
  | { kind: 'tab'; text: string }
  | { kind: 'lyric'; text: string };

function parseTabContent(raw: string): TabLine[] {
  return raw.split('\n').map((line): TabLine => {
    const trimmed = line.trim();
    if (/^\[(Verse|Chorus|Bridge|Intro|Outro|Pre-Chorus|Solo)[^\]]*\]/i.test(trimmed)) {
      return { kind: 'section', text: trimmed.replace(/^\[|\]$/g, '') };
    }
    if (trimmed.includes('[ch]')) {
      const chords = [...trimmed.matchAll(/\[ch\]([^\[]+)\[\/ch\]/g)].map((m) => m[1]);
      return { kind: 'chords', chords };
    }
    if (/^[eEBGDAd]\|/.test(trimmed)) {
      return { kind: 'tab', text: line };
    }
    return { kind: 'lyric', text: line };
  });
}

type DnaTab = 'blueprint' | 'fingerprints' | 'connections';

export default function SongDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<DnaTab>('blueprint');
  const [sessionModal, setSessionModal] = useState(false);
  const [duration, setDuration] = useState('');
  const [tabUrl, setTabUrl] = useState('');
  const [tabPasteText, setTabPasteText] = useState('');
  const [showTabInput, setShowTabInput] = useState(false);
  const [tabInputMode, setTabInputMode] = useState<'paste' | 'url'>('paste');

  const { data: songData, isLoading } = useQuery({
    queryKey: ['song', id],
    queryFn: () => songsApi.get(id),
  });

  const { data: libraryData } = useQuery({
    queryKey: ['library'],
    queryFn: () => libraryApi.list(),
  });

  const song = songData?.song;
  const userSong = libraryData?.library.find((e) => e.songs.id === id)?.user_songs;

  const dnaMutation = useMutation({
    mutationFn: () => songsApi.generateDna(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['song', id] }),
    onError: (err: Error) => Alert.alert('Error', err.message),
  });

  const sessionMutation = useMutation({
    mutationFn: (mins: number) => libraryApi.logSession(userSong!.id, { durationMinutes: mins }),
    onSuccess: ({ xpAwarded }) => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      setSessionModal(false);
      setDuration('');
      Alert.alert('Session logged!', `+${xpAwarded} XP earned`);
    },
    onError: (err: Error) => Alert.alert('Error', err.message),
  });

  const statusMutation = useMutation({
    mutationFn: (status: 'discovered' | 'learning' | 'playable' | 'mastered') =>
      libraryApi.update(userSong!.id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['library'] }),
  });

  const tabMutation = useMutation({
    mutationFn: ({ mode, value }: { mode: 'paste' | 'url'; value: string }) =>
      mode === 'paste'
        ? libraryApi.saveTab(userSong!.id, value)
        : libraryApi.importTab(userSong!.id, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      setShowTabInput(false);
      setTabUrl('');
      setTabPasteText('');
    },
    onError: (err: Error) => Alert.alert('Import failed', err.message),
  });

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0f0f] items-center justify-center">
        <ActivityIndicator color="#f97316" />
      </View>
    );
  }

  if (!song) {
    return (
      <View className="flex-1 bg-[#0f0f0f] items-center justify-center">
        <Text className="text-muted">Song not found</Text>
      </View>
    );
  }

  const hasDna = !!(song.dnaBlueprint);
  const blueprint = song.dnaBlueprint as unknown as SongBlueprint | undefined;
  const fingerprints = song.dnaFingerprints as unknown as SongFingerprint[] | undefined;
  const connections = song.dnaConnections as unknown as SongConnection[] | undefined;

  return (
    <SafeAreaView className="flex-1 bg-[#0d0d0f]" style={{ flex: 1, backgroundColor: '#0d0d0f' }}>
      {/* Back button — outside ScrollView so it's always tappable */}
      <TouchableOpacity
        onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/library')}
        style={{ position: 'absolute', top: 52, left: 16, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 999, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: '#fff', fontSize: 20 }}>‹</Text>
      </TouchableOpacity>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero */}
        <View>
          {song.albumArtUrl ? (
            <Image source={{ uri: song.albumArtUrl }} style={{ width: '100%', height: 260 }} />
          ) : (
            <View style={{ width: '100%', height: 260, backgroundColor: '#1e1e20', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 72 }}>🎸</Text>
            </View>
          )}
          {/* Gradient overlay */}
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, background: 'linear-gradient(to bottom, transparent, #0d0d0f)' } as any} />
        </View>

        <View className="px-4 pt-4">
          {/* Title + metadata */}
          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: -0.5, marginBottom: 4 }}>{song.title}</Text>
          <Text style={{ color: '#636366', fontSize: 14, marginBottom: 12 }}>{song.artist}{song.album ? ` · ${song.album}` : ''}</Text>
          <View className="flex-row gap-3 mb-4 flex-wrap">
            {song.key && <Pill label={song.key} />}
            {song.bpm && <Pill label={`${song.bpm} BPM`} />}
            {song.timeSignature && <Pill label={song.timeSignature} />}
          </View>

          {/* Status selector */}
          {userSong && (
            <View className="mb-4">
              <Text className="text-muted text-xs mb-2 uppercase tracking-wider">Status</Text>
              <View className="flex-row gap-2">
                {(['discovered', 'learning', 'playable', 'mastered'] as const).map((s) => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => statusMutation.mutate(s)}
                    className={`px-3 py-1.5 rounded-full ${userSong.status === s ? 'bg-brand' : 'bg-card'}`}
                  >
                    <Text className={`text-xs capitalize ${userSong.status === s ? 'text-white font-semibold' : 'text-muted'}`}>
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Log practice button */}
          {userSong && (
            <TouchableOpacity
              onPress={() => setSessionModal(true)}
              className="bg-accent/20 border border-accent/30 rounded-xl py-3 items-center mb-6"
            >
              <Text className="text-accent font-semibold">+ Log Practice Session</Text>
            </TouchableOpacity>
          )}

          {/* Tab Section */}
          {userSong && (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>🎸 Tab</Text>
                {userSong.tabContent ? (
                  <TouchableOpacity onPress={() => setShowTabInput(!showTabInput)}>
                    <Text style={{ color: '#c9a96e', fontSize: 13 }}>
                      {showTabInput ? 'Cancel' : 'Update URL'}
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* Tab import input */}
              {(!userSong.tabContent || showTabInput) && (
                <View style={{ backgroundColor: '#1e1e20', borderRadius: 12, padding: 16, marginBottom: userSong.tabContent ? 12 : 0 }}>
                  {/* Mode toggle */}
                  <View style={{ flexDirection: 'row', backgroundColor: '#111113', borderRadius: 8, padding: 3, marginBottom: 12 }}>
                    {(['paste', 'url'] as const).map((mode) => (
                      <TouchableOpacity
                        key={mode}
                        onPress={() => setTabInputMode(mode)}
                        style={{ flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: 6, backgroundColor: tabInputMode === mode ? '#c9a96e' : 'transparent' }}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '600', color: tabInputMode === mode ? '#000' : '#9a9a9e' }}>
                          {mode === 'paste' ? 'Paste Text' : 'Import URL'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {tabInputMode === 'paste' ? (
                    <>
                      <Text style={{ color: '#9a9a9e', fontSize: 12, marginBottom: 8 }}>
                        Copy tab text from Ultimate Guitar or any site, then paste it here.
                      </Text>
                      <TextInput
                        style={{ backgroundColor: '#111113', color: '#e0e0e0', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, fontFamily: 'monospace' as any, minHeight: 120, textAlignVertical: 'top', marginBottom: 10 }}
                        placeholder={'[Verse]\n[ch]G[/ch]  [ch]Em[/ch]  [ch]C[/ch]  [ch]D[/ch]\ne|--3--0--0--2--|\nB|--3--0--1--3--|'}
                        placeholderTextColor="#444"
                        value={tabPasteText}
                        onChangeText={setTabPasteText}
                        multiline
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      <TouchableOpacity
                        onPress={() => { if (tabPasteText.trim()) tabMutation.mutate({ mode: 'paste', value: tabPasteText.trim() }); }}
                        disabled={tabMutation.isPending || !tabPasteText.trim()}
                        style={{ backgroundColor: tabPasteText.trim() ? '#c9a96e' : '#333', borderRadius: 8, paddingVertical: 10, alignItems: 'center' }}
                      >
                        {tabMutation.isPending ? (
                          <ActivityIndicator color="#000" size="small" />
                        ) : (
                          <Text style={{ color: tabPasteText.trim() ? '#000' : '#666', fontWeight: '600', fontSize: 14 }}>Save Tab</Text>
                        )}
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <Text style={{ color: '#9a9a9e', fontSize: 12, marginBottom: 8 }}>
                        Works best with Chordie, E-Chords, and similar sites. Ultimate Guitar blocks automated imports.
                      </Text>
                      <TextInput
                        style={{ backgroundColor: '#111113', color: '#fff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 10 }}
                        placeholder="https://www.chordie.com/..."
                        placeholderTextColor="#636366"
                        value={tabUrl}
                        onChangeText={setTabUrl}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="url"
                      />
                      <TouchableOpacity
                        onPress={() => { if (tabUrl.trim()) tabMutation.mutate({ mode: 'url', value: tabUrl.trim() }); }}
                        disabled={tabMutation.isPending || !tabUrl.trim()}
                        style={{ backgroundColor: tabUrl.trim() ? '#c9a96e' : '#333', borderRadius: 8, paddingVertical: 10, alignItems: 'center' }}
                      >
                        {tabMutation.isPending ? (
                          <ActivityIndicator color="#000" size="small" />
                        ) : (
                          <Text style={{ color: tabUrl.trim() ? '#000' : '#666', fontWeight: '600', fontSize: 14 }}>Import Tab</Text>
                        )}
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              )}

              {/* Tab content */}
              {userSong.tabContent && !showTabInput && (
                <View style={{ backgroundColor: '#1e1e20', borderRadius: 12, padding: 16 }}>
                  {userSong.tabSource && (
                    <Text style={{ color: '#636366', fontSize: 11, marginBottom: 12 }}>
                      Source: {userSong.tabSource}
                    </Text>
                  )}
                  <View>
                    {parseTabContent(userSong.tabContent).map((line, i) => {
                      if (line.kind === 'section') {
                        return (
                          <Text key={i} style={{ color: '#c9a96e', fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginTop: 16, marginBottom: 4 }}>
                            {line.text}
                          </Text>
                        );
                      }
                      if (line.kind === 'chords') {
                        return (
                          <View key={i} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 2 }}>
                            {line.chords.map((ch, j) => (
                              <Text key={j} style={{ color: '#c9a96e', fontFamily: 'monospace' as any, fontSize: 14, fontWeight: '600' }}>
                                {ch}
                              </Text>
                            ))}
                          </View>
                        );
                      }
                      if (line.kind === 'tab') {
                        return (
                          <Text key={i} style={{ color: '#9a9a9e', fontFamily: 'monospace' as any, fontSize: 12, lineHeight: 19 }}>
                            {line.text}
                          </Text>
                        );
                      }
                      return (
                        <Text key={i} style={{ color: '#e0e0e0', fontSize: 13, lineHeight: 20 }}>
                          {line.text}
                        </Text>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Song DNA Section */}
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-white text-xl font-bold">🧬 Song DNA</Text>
              {!hasDna && (
                <TouchableOpacity
                  onPress={() => dnaMutation.mutate()}
                  disabled={dnaMutation.isPending}
                  className="bg-brand/20 border border-brand/30 px-3 py-1.5 rounded-lg"
                >
                  {dnaMutation.isPending ? (
                    <ActivityIndicator size="small" color="#f97316" />
                  ) : (
                    <Text className="text-brand text-sm font-medium">Generate</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            {hasDna ? (
              <>
                {/* DNA Tabs */}
                <View className="flex-row bg-card rounded-xl p-1 mb-4">
                  {(['blueprint', 'fingerprints', 'connections'] as DnaTab[]).map((tab) => (
                    <TouchableOpacity
                      key={tab}
                      onPress={() => setActiveTab(tab)}
                      className={`flex-1 py-2 rounded-lg items-center ${activeTab === tab ? 'bg-brand' : ''}`}
                    >
                      <Text className={`text-xs font-medium capitalize ${activeTab === tab ? 'text-white' : 'text-muted'}`}>
                        {tab}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {activeTab === 'blueprint' && blueprint && (
                  <BlueprintPanel blueprint={blueprint} />
                )}
                {activeTab === 'fingerprints' && fingerprints && (
                  <FingerprintsPanel fingerprints={fingerprints} />
                )}
                {activeTab === 'connections' && connections && (
                  <ConnectionsPanel connections={connections} />
                )}
              </>
            ) : (
              <View className="bg-card rounded-xl p-4 items-center">
                <Text className="text-muted text-center text-sm">
                  Generate an AI-powered music theory analysis for this song.{'\n'}
                  Takes ~10 seconds, cached forever.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Practice Session Modal */}
      <Modal visible={sessionModal} transparent animationType="fade">
        <View className="flex-1 bg-black/70 justify-end">
          <View className="bg-surface rounded-t-3xl p-6">
            <Text className="text-white text-xl font-bold mb-4">Log Practice Session</Text>
            <Text className="text-muted mb-2 text-sm">How many minutes did you practice?</Text>
            <TextInput
              className="bg-card text-white rounded-xl px-4 py-3 text-lg mb-4"
              placeholder="e.g. 30"
              placeholderTextColor="#636366"
              value={duration}
              onChangeText={setDuration}
              keyboardType="number-pad"
              autoFocus
            />
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => { setSessionModal(false); setDuration(''); }}
                className="flex-1 bg-card rounded-xl py-4 items-center"
              >
                <Text className="text-muted">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const mins = parseInt(duration);
                  if (!mins || mins < 1) return;
                  sessionMutation.mutate(mins);
                }}
                disabled={sessionMutation.isPending}
                className="flex-1 bg-brand rounded-xl py-4 items-center"
              >
                {sessionMutation.isPending ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-semibold">Log Session</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <View className="bg-card px-3 py-1 rounded-full">
      <Text className="text-muted text-xs">{label}</Text>
    </View>
  );
}

function BlueprintPanel({ blueprint }: { blueprint: SongBlueprint }) {
  return (
    <View className="gap-4">
      <View className="bg-card rounded-xl p-4">
        <Text className="text-brand text-xs font-semibold uppercase tracking-wider mb-2">Key & Harmony</Text>
        <Text className="text-white text-sm leading-relaxed">{blueprint.keyExplained}</Text>
      </View>

      {blueprint.structure.length > 0 && (
        <View className="bg-card rounded-xl p-4">
          <Text className="text-brand text-xs font-semibold uppercase tracking-wider mb-2">Structure</Text>
          <View className="flex-row flex-wrap gap-2">
            {blueprint.structure.map((section, i) => (
              <View key={i} className="bg-surface px-3 py-1 rounded-full">
                <Text className="text-white text-xs">{section}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {Object.keys(blueprint.chordFunctions).length > 0 && (
        <View className="bg-card rounded-xl p-4">
          <Text className="text-brand text-xs font-semibold uppercase tracking-wider mb-2">Chord Functions</Text>
          {Object.entries(blueprint.chordFunctions).map(([chord, fn]) => (
            <View key={chord} className="flex-row justify-between py-1 border-b border-surface">
              <Text className="text-white font-medium">{chord}</Text>
              <Text className="text-muted text-sm">{fn}</Text>
            </View>
          ))}
        </View>
      )}

      <View className="bg-card rounded-xl p-4">
        <Text className="text-brand text-xs font-semibold uppercase tracking-wider mb-2">Mood</Text>
        <Text className="text-white text-sm leading-relaxed">{blueprint.moodAnalysis}</Text>
      </View>
    </View>
  );
}

function FingerprintsPanel({ fingerprints }: { fingerprints: SongFingerprint[] }) {
  return (
    <View className="gap-3">
      {fingerprints.map((fp, i) => (
        <View key={i} className="bg-card rounded-xl p-4">
          <Text className="text-brand font-semibold mb-1">{fp.technique}</Text>
          <Text className="text-white text-sm mb-2 leading-relaxed">{fp.description}</Text>
          <Text className="text-muted text-xs leading-relaxed italic">{fp.artistContext}</Text>
        </View>
      ))}
    </View>
  );
}

function ConnectionsPanel({ connections }: { connections: SongConnection[] }) {
  return (
    <View className="gap-3">
      {connections.map((conn, i) => (
        <View key={i} className="bg-card rounded-xl p-4">
          <Text className="text-white text-sm mb-2 leading-relaxed">{conn.description}</Text>
          {conn.songs.map((song, j) => (
            <Text key={j} className="text-brand text-sm">• {song}</Text>
          ))}
        </View>
      ))}
    </View>
  );
}
