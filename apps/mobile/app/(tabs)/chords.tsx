import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, SafeAreaView, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { chordsApi } from '../../lib/api';
import ChordDiagram from '../../components/chord/ChordDiagram';
import CircleOfFifths from '../../components/CircleOfFifths';
import type { ChordShape } from '../../lib/api';

const ROOTS = ['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'];
const TYPES = ['major', 'minor', 'major7', 'minor7', '7', 'sus2', 'sus4', 'add9', 'dim', 'aug'];

export default function ChordsScreen() {
  const [selectedRoot, setSelectedRoot] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [detailChord, setDetailChord] = useState<ChordShape | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['chords', selectedRoot, selectedType],
    queryFn: () => chordsApi.list({
      root: selectedRoot ?? undefined,
      type: selectedType ?? undefined,
    }),
  });

  const chords = data?.chords ?? [];

  return (
    <SafeAreaView className="flex-1 bg-[#0f0f0f]" style={{ flex: 1, backgroundColor: '#0d0d0f' }}>
      <View className="px-4 pt-4 pb-2">
        <Text className="text-white text-2xl font-bold mb-3">Chord Lab</Text>

        {/* Root filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
          {ROOTS.map((root) => (
            <TouchableOpacity
              key={root}
              onPress={() => setSelectedRoot(selectedRoot === root ? null : root)}
              className={`mr-2 px-3 py-1.5 rounded-full ${selectedRoot === root ? 'bg-brand' : 'bg-card'}`}
            >
              <Text className={`text-sm font-medium ${selectedRoot === root ? 'text-white' : 'text-muted'}`}>
                {root}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Type filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
          {TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              onPress={() => setSelectedType(selectedType === type ? null : type)}
              className={`mr-2 px-3 py-1.5 rounded-full ${selectedType === type ? 'bg-brand' : 'bg-card'}`}
            >
              <Text className={`text-xs font-medium ${selectedType === type ? 'text-white' : 'text-muted'}`}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <Text className="text-muted text-center mt-10">Loading chords...</Text>
      ) : chords.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-muted text-center">
            No chords found. The chord library is seeded via{'\n'}`pnpm db:seed` — see README.
          </Text>
        </View>
      ) : (
        <FlatList
          data={chords}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
          columnWrapperStyle={{ gap: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setDetailChord(item)}
              className="flex-1 bg-card rounded-xl p-3 mb-3 items-center"
            >
              <ChordDiagram chord={item} size="sm" />
              <Text className="text-white font-medium mt-2 text-sm">{item.name}</Text>
              <Text className="text-muted text-xs capitalize">{item.position}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Chord detail modal */}
      <Modal
        visible={!!detailChord}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailChord(null)}
      >
        <View className="flex-1 bg-black/70 justify-end">
          <View className="bg-surface rounded-t-3xl p-6 items-center" style={{ backgroundColor: '#111113', maxHeight: '90%' }}>
            <TouchableOpacity
              onPress={() => setDetailChord(null)}
              className="absolute top-4 right-6"
              style={{ zIndex: 10 }}
            >
              <Text className="text-muted text-lg">✕</Text>
            </TouchableOpacity>

            {detailChord && (
              <ScrollView showsVerticalScrollIndicator={false} style={{ width: '100%' }} contentContainerStyle={{ alignItems: 'center' }}>
                <Text className="text-white text-2xl font-bold mb-1">{detailChord.name}</Text>
                <Text className="text-muted text-sm mb-4 capitalize">{detailChord.position}</Text>
                <ChordDiagram chord={detailChord} size="lg" />

                <View className="w-full mt-4 gap-2">
                  {detailChord.cagedShape && (
                    <View className="flex-row justify-between">
                      <Text className="text-muted text-sm">CAGED Shape</Text>
                      <Text className="text-white font-medium">{detailChord.cagedShape}-shape</Text>
                    </View>
                  )}
                  {detailChord.difficulty && (
                    <View className="flex-row justify-between">
                      <Text className="text-muted text-sm">Difficulty</Text>
                      <Text className="text-white font-medium">{'★'.repeat(detailChord.difficulty)}{'☆'.repeat(5 - detailChord.difficulty)}</Text>
                    </View>
                  )}
                  <View className="flex-row justify-between">
                    <Text className="text-muted text-sm">Fingers</Text>
                    <Text className="text-white font-medium">
                      {detailChord.fingers.filter((f) => f.fret > 0).length} finger(s)
                    </Text>
                  </View>
                </View>

                <CircleOfFifths root={detailChord.root} size={260} />
                <View style={{ height: 16 }} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
