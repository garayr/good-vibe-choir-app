import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Sunburst } from '@/components/sunburst';
import { TrackPlayer } from '@/components/track-player';
import { WhatsappButton } from '@/components/whatsapp-button';
import { getLocation } from '@/data/locations';
import { fetchSong, useLoad } from '@/data/catalogue';
import { Loading, LoadError } from '@/components/load-state';
import { isDemoMode } from '@/lib/supabase';
import { colors, fonts, radius, space } from '@/theme';

/** A few drawn staff lines so the placeholder reads as "sheet music". */
function StaffPreview() {
  return (
    <View style={styles.staffBox}>
      {[0, 1].map((system) => (
        <View key={system} style={styles.system}>
          {[0, 1, 2, 3, 4].map((line) => (
            <View key={line} style={styles.staffLine} />
          ))}
          <Text style={styles.clef}>𝄞</Text>
        </View>
      ))}
    </View>
  );
}

export default function SongScreen() {
  const { locationId, songId } = useLocalSearchParams<{ locationId: string; songId: string }>();
  const songLoad = useLoad(() => fetchSong(songId ?? ''), [songId]);
  const song = songLoad.data;
  const location = getLocation(locationId);
  const [activeId, setActiveId] = useState<string | null>(null);

  if (!song) {
    return (
      <Sunburst>
        <View style={styles.page}>
          {songLoad.loading ? (
            <Loading />
          ) : songLoad.error ? (
            <LoadError message={songLoad.error} onRetry={songLoad.reload} />
          ) : (
            <Text style={styles.meta}>Song not found.</Text>
          )}
        </View>
      </Sunburst>
    );
  }

  return (
    <Sunburst>
      <Stack.Screen options={{ title: song.title }} />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.card}>
          <Text style={styles.title}>{song.title}</Text>
          <Text style={styles.meta}>
            {[song.artist, song.key && `Key of ${song.key}`].filter(Boolean).join(' · ')}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Sheet music</Text>
          <StaffPreview />
          {song.sheetMusicUrl ? (
            <Pressable
              onPress={() => WebBrowser.openBrowserAsync(song.sheetMusicUrl!)}
              style={({ pressed }) => [styles.primary, pressed && { opacity: 0.85 }]}>
              <Text style={styles.primaryText}>OPEN SHEET MUSIC (PDF)</Text>
            </Pressable>
          ) : (
            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                The sheet music for this song hasn't been added yet.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Practice tracks</Text>
          <View style={{ gap: space(2.5), alignSelf: 'stretch' }}>
            {song.parts.map((part, i) => {
              const id = `${song.id}-${i}`;
              return (
                <TrackPlayer
                  key={id}
                  id={id}
                  part={part}
                  activeId={activeId}
                  onPlay={setActiveId}
                />
              );
            })}
          </View>
          {song.parts.length === 0 && (
            <Text style={styles.hint}>No recordings have been added for this song yet.</Text>
          )}
          {isDemoMode && (
            <Text style={styles.hint}>Demo tones for now. Real recordings will replace these.</Text>
          )}
        </View>

        {location && (
          <View style={styles.card}>
            <Text style={styles.askText}>Questions about this song?</Text>
            <View style={{ alignSelf: 'stretch' }}>
              <WhatsappButton location={location} />
            </View>
          </View>
        )}
      </ScrollView>
    </Sunburst>
  );
}

const styles = StyleSheet.create({
  page: { padding: space(5), gap: space(4), paddingBottom: space(12) },
  card: {
    backgroundColor: colors.card,
    padding: space(5),
    gap: space(3),
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 30,
    color: colors.brand,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  meta: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  section: { fontFamily: fonts.heading, fontSize: 22, color: colors.brand },
  staffBox: { gap: space(12), paddingVertical: space(2), alignSelf: 'stretch' },
  system: { gap: 7, position: 'relative', paddingLeft: space(1) },
  staffLine: { height: 1, backgroundColor: '#B9AFAB' },
  clef: {
    position: 'absolute',
    left: 2,
    top: -14,
    fontSize: 46,
    color: colors.text,
    lineHeight: 64,
  },
  primary: {
    alignSelf: 'stretch',
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: space(3.5),
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 14, letterSpacing: 1 },
  notice: {
    alignSelf: 'stretch',
    backgroundColor: colors.warningSoft,
    borderRadius: radius.sm,
    padding: space(3),
  },
  noticeText: {
    color: colors.warning,
    fontSize: 13,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
  },
  hint: { fontSize: 12, fontFamily: fonts.body, color: colors.textMuted, textAlign: 'center' },
  askText: { fontSize: 15, fontFamily: fonts.bodyMedium, color: colors.text },
});
