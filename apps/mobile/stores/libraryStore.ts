import { create } from 'zustand';
import type { LibraryEntry } from '../lib/api';

interface LibraryState {
  library: LibraryEntry[];
  setLibrary: (library: LibraryEntry[]) => void;
  addEntry: (entry: LibraryEntry) => void;
  removeEntry: (userSongId: string) => void;
  updateEntry: (userSongId: string, updates: Partial<LibraryEntry['user_songs']>) => void;
}

export const useLibraryStore = create<LibraryState>((set) => ({
  library: [],
  setLibrary: (library) => set({ library }),
  addEntry: (entry) => set((s) => ({ library: [entry, ...s.library] })),
  removeEntry: (userSongId) =>
    set((s) => ({ library: s.library.filter((e) => e.user_songs.id !== userSongId) })),
  updateEntry: (userSongId, updates) =>
    set((s) => ({
      library: s.library.map((e) =>
        e.user_songs.id === userSongId
          ? { ...e, user_songs: { ...e.user_songs, ...updates } }
          : e,
      ),
    })),
}));
