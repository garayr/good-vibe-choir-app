import type { AudioSource } from 'expo-audio';

export type Part = {
  name: string;
  audio: AudioSource;
};

export type SongSummary = {
  id: string;
  title: string;
  artist: string;
  key: string;
};

export type Song = SongSummary & {
  /** A link the phone can open, or null if no PDF has been added yet. */
  sheetMusicUrl: string | null;
  parts: Part[];
};
