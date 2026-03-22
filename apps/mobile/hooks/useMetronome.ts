import { useState, useEffect, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';

type TimeSig = '4/4' | '3/4' | '6/8';

interface MetronomeState {
  bpm: number;
  isPlaying: boolean;
  beat: number;
  timeSignature: TimeSig;
  setBpm: (bpm: number) => void;
  toggle: () => void;
  setTimeSignature: (sig: TimeSig) => void;
  tapTempo: () => void;
}

export function useMetronome(): MetronomeState {
  const [bpm, setBpmState] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  const [beat, setBeat] = useState(1);
  const [timeSignature, setTimeSig] = useState<TimeSig>('4/4');

  const soundRef = useRef<Audio.Sound | null>(null);
  const accentSoundRef = useRef<Audio.Sound | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tapTimesRef = useRef<number[]>([]);
  const beatRef = useRef(1);

  const beatsPerMeasure = timeSignature === '6/8' ? 6 : timeSignature === '3/4' ? 3 : 4;

  // Load click sounds
  useEffect(() => {
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

    let sound: Audio.Sound;
    let accentSound: Audio.Sound;

    Audio.Sound.createAsync(require('../assets/click.wav'))
      .then(({ sound: s }) => { sound = s; soundRef.current = s; })
      .catch(() => {}); // graceful: sound file may not exist yet

    Audio.Sound.createAsync(require('../assets/click-accent.wav'))
      .then(({ sound: s }) => { accentSound = s; accentSoundRef.current = s; })
      .catch(() => {});

    return () => {
      sound?.unloadAsync();
      accentSound?.unloadAsync();
    };
  }, []);

  // Metronome tick
  const tick = useCallback(() => {
    const currentBeat = beatRef.current;
    setBeat(currentBeat);

    const sound = currentBeat === 1 ? accentSoundRef.current : soundRef.current;
    if (sound) {
      sound.setPositionAsync(0).then(() => sound.playAsync()).catch(() => {});
    }

    beatRef.current = (currentBeat % beatsPerMeasure) + 1;
  }, [beatsPerMeasure]);

  // Start/stop interval
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!isPlaying) return;

    beatRef.current = 1;
    tick();
    intervalRef.current = setInterval(tick, (60 / bpm) * 1000);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, bpm, tick]);

  function setBpm(newBpm: number) {
    setBpmState(Math.min(300, Math.max(20, newBpm)));
  }

  function toggle() {
    setIsPlaying((p) => !p);
  }

  function setTimeSignature(sig: TimeSig) {
    setTimeSig(sig);
    beatRef.current = 1;
  }

  function tapTempo() {
    const now = Date.now();
    tapTimesRef.current.push(now);

    // Keep last 8 taps
    if (tapTimesRef.current.length > 8) {
      tapTimesRef.current = tapTimesRef.current.slice(-8);
    }

    if (tapTimesRef.current.length >= 2) {
      const intervals = tapTimesRef.current
        .slice(1)
        .map((t, i) => t - tapTimesRef.current[i]);
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const newBpm = Math.round(60000 / avgInterval);
      setBpm(newBpm);
    }

    // Reset tap buffer after 2 seconds of inactivity
    setTimeout(() => {
      if (tapTimesRef.current.length > 0 && Date.now() - tapTimesRef.current[tapTimesRef.current.length - 1] >= 1900) {
        tapTimesRef.current = [];
      }
    }, 2000);
  }

  return { bpm, isPlaying, beat, timeSignature, setBpm, toggle, setTimeSignature, tapTempo };
}
