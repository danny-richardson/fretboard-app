import { useCallback } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated';
import { useMetronome } from '../../hooks/useMetronome';

const TIME_SIGS = ['4/4', '3/4', '6/8'] as const;

export default function MetronomeScreen() {
  const {
    bpm, isPlaying, beat, timeSignature,
    setBpm, toggle, setTimeSignature, tapTempo,
  } = useMetronome();

  const scale = useSharedValue(1);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Pulse on each beat
  const handleBeatPulse = useCallback(() => {
    scale.value = withSequence(
      withTiming(1.15, { duration: 60 }),
      withTiming(1, { duration: 100 }),
    );
  }, []);

  const beatsPerMeasure = timeSignature === '6/8' ? 6 : timeSignature === '3/4' ? 3 : 4;

  return (
    <SafeAreaView className="flex-1 bg-[#0f0f0f]" style={{ flex: 1, backgroundColor: '#0d0d0f' }}>
      <View className="flex-1 px-6 pt-6 items-center">
        <Text className="text-white text-2xl font-bold mb-8">Metronome</Text>

        {/* Beat visualizer */}
        <View className="flex-row gap-3 mb-12 justify-center">
          {Array.from({ length: beatsPerMeasure }).map((_, i) => (
            <Animated.View
              key={i}
              style={i === (beat - 1) % beatsPerMeasure ? pulseStyle : undefined}
              className={`w-8 h-8 rounded-full ${
                i === (beat - 1) % beatsPerMeasure
                  ? i === 0 ? 'bg-brand' : 'bg-blue-500'
                  : 'bg-card'
              }`}
            />
          ))}
        </View>

        {/* BPM display */}
        <Text className="text-white text-7xl font-thin mb-2">{bpm}</Text>
        <Text className="text-muted mb-8">BPM</Text>

        {/* BPM controls */}
        <View className="flex-row items-center gap-6 mb-6">
          <TouchableOpacity
            onPress={() => setBpm(Math.max(20, bpm - 5))}
            className="bg-card w-14 h-14 rounded-full items-center justify-center"
          >
            <Text className="text-white text-2xl">−</Text>
          </TouchableOpacity>

          <View className="flex-1 items-center">
            <View className="w-full h-1 bg-card rounded-full">
              <View
                className="h-1 bg-brand rounded-full"
                style={{ width: `${((bpm - 20) / 280) * 100}%` }}
              />
            </View>
            <View className="flex-row justify-between w-full mt-1">
              <Text className="text-muted text-xs">20</Text>
              <Text className="text-muted text-xs">300</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setBpm(Math.min(300, bpm + 5))}
            className="bg-card w-14 h-14 rounded-full items-center justify-center"
          >
            <Text className="text-white text-2xl">+</Text>
          </TouchableOpacity>
        </View>

        {/* Time signature */}
        <View className="flex-row gap-2 mb-8">
          {TIME_SIGS.map((sig) => (
            <TouchableOpacity
              key={sig}
              onPress={() => setTimeSignature(sig)}
              className={`px-4 py-2 rounded-full ${timeSignature === sig ? 'bg-brand' : 'bg-card'}`}
            >
              <Text className={`font-medium ${timeSignature === sig ? 'text-white' : 'text-muted'}`}>
                {sig}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Play / Tap tempo */}
        <View className="flex-row gap-4">
          <TouchableOpacity
            onPress={() => { toggle(); handleBeatPulse(); }}
            className={`flex-1 py-5 rounded-2xl items-center ${isPlaying ? 'bg-card border border-brand' : 'bg-brand'}`}
          >
            <Text className="text-white text-xl font-semibold">
              {isPlaying ? '⏹ Stop' : '▶ Start'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={tapTempo}
            className="flex-1 bg-card py-5 rounded-2xl items-center"
          >
            <Text className="text-white text-xl font-semibold">Tap</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
