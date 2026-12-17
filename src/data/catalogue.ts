/**
 * Where the app gets its songs.
 *
 * Online: from the Supabase database, with sheet music and recordings in a
 * private storage bucket called "music". Files are only handed out as
 * short-lived links to signed-in members (see supabase/schema.sql).
 *
 * Demo mode: from the placeholder songs in demo-songs.ts.
 */
import { useCallback, useEffect, useState } from 'react';

import { isDemoMode, supabase } from '@/lib/supabase';

import { DEMO_SONGS } from './demo-songs';
import { getLocation } from './locations';
import type { Song, SongSummary } from './types';

const BUCKET = 'music';
const LINK_LIFETIME_SECONDS = 60 * 60 * 6; // links to files last 6 hours

export async function fetchSongsForLocation(locationId: string): Promise<SongSummary[]> {
  if (isDemoMode) {
    const ids = getLocation(locationId)?.songIds ?? [];
    return DEMO_SONGS.filter((s) => ids.includes(s.id));
  }
  const { data, error } = await supabase!
    .from('location_songs')
    .select('songs(id, title, artist, key)')
    .eq('location_id', locationId);
  if (error) throw error;
  return (data ?? [])
    .map((row: any) => row.songs)
    .filter(Boolean)
    .map((s: any) => ({ id: s.id, title: s.title, artist: s.artist ?? '', key: s.key ?? '' }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function fetchSong(songId: string): Promise<Song | undefined> {
  if (isDemoMode) return DEMO_SONGS.find((s) => s.id === songId);

  const { data, error } = await supabase!
    .from('songs')
    .select('id, title, artist, key, sheet_music_path, song_parts(name, audio_path, sort_order)')
    .eq('id', songId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return undefined;

  const parts = [...((data as any).song_parts ?? [])].sort(
    (a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );
  const paths = [data.sheet_music_path, ...parts.map((p: any) => p.audio_path)].filter(
    Boolean,
  ) as string[];

  const links = new Map<string, string>();
  if (paths.length) {
    const { data: signed, error: signError } = await supabase!.storage
      .from(BUCKET)
      .createSignedUrls(paths, LINK_LIFETIME_SECONDS);
    if (signError) throw signError;
    signed?.forEach((s) => s.path && s.signedUrl && links.set(s.path, s.signedUrl));
  }

  return {
    id: data.id,
    title: data.title,
    artist: data.artist ?? '',
    key: data.key ?? '',
    sheetMusicUrl: data.sheet_music_path ? (links.get(data.sheet_music_path) ?? null) : null,
    parts: parts
      .filter((p: any) => links.has(p.audio_path))
      .map((p: any) => ({ name: p.name, audio: { uri: links.get(p.audio_path)! } })),
  };
}

/** Small helper so screens can show loading and error states. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    run()
      .then(setData)
      .catch((e) => setError(e?.message ?? 'Something went wrong.'))
      .finally(() => setLoading(false));
  }, [run]);

  useEffect(reload, [reload]);
  return { data, error, loading, reload };
}
