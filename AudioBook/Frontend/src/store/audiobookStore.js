import { create } from 'zustand'

export const useAudiobookStore = create((set) => ({
  audiobooks: [],
  currentAudiobook: null,
  isLoading: false,
  error: null,

  setAudiobooks: (audiobooks) => set({ audiobooks }),
  setCurrentAudiobook: (audiobook) => set({ currentAudiobook: audiobook }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  addAudiobook: (audiobook) => set((state) => ({
    audiobooks: [audiobook, ...state.audiobooks]
  })),

  updateAudiobook: (id, updates) => set((state) => ({
    audiobooks: state.audiobooks.map((ab) =>
      ab._id === id ? { ...ab, ...updates } : ab
    ),
    currentAudiobook: state.currentAudiobook?._id === id
      ? { ...state.currentAudiobook, ...updates }
      : state.currentAudiobook
  }))
}))
