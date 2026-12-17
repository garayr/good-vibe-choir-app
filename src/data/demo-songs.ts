/**
 * DEMO MODE ONLY. Placeholder songs bundled in the app so it can be tried
 * before the online setup is done. Once Supabase is connected (see SETUP.md),
 * songs, sheet music and recordings come from there instead, and only
 * signed-in members can reach them.
 */
import type { Part, Song } from './types';

const DEMO = {
  full: require('../../assets/samples/demo-full.wav'),
  high: require('../../assets/samples/demo-high.wav'),
  middle: require('../../assets/samples/demo-middle.wav'),
  low: require('../../assets/samples/demo-low.wav'),
};

const demoParts = (): Part[] => [
  { name: 'Full mix', audio: DEMO.full },
  { name: 'High (sopranos)', audio: DEMO.high },
  { name: 'Middle (altos)', audio: DEMO.middle },
  { name: 'Low (tenors and basses)', audio: DEMO.low },
];

const placeholder = (id: string, n: number, key: string): Song => ({
  id,
  title: `Placeholder song ${n}`,
  artist: 'Replace with real song',
  key,
  sheetMusicUrl: null,
  parts: demoParts(),
});

export const DEMO_SONGS: Song[] = [
  placeholder('song-01', 1, 'C major'),
  placeholder('song-02', 2, 'G major'),
  placeholder('song-03', 3, 'A minor'),
  placeholder('song-04', 4, 'D major'),
  placeholder('song-05', 5, 'F major'),
  placeholder('song-06', 6, 'E minor'),
  placeholder('song-07', 7, 'B♭ major'),
  placeholder('song-08', 8, 'E♭ major'),
];
