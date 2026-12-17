import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Part } from '@/data/types';
import { colors, fonts, radius, space } from '@/theme';

function fmt(sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * One practice track. `activeId`/`onPlay` make sure only one track plays at a time.
 */
export function TrackPlayer({
  part,
  id,
  activeId,
  onPlay,
}: {
  part: Part;
  id: string;
  activeId: string | null;
  onPlay: (id: string) => void;
}) {
  const player = useAudioPlayer(part.audio);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (activeId !== id && status.playing) player.pause();
  }, [activeId, id, player, status.playing]);

  const progress = status.duration > 0 ? Math.min(1, status.currentTime / status.duration) : 0;
  const finished = status.duration > 0 && status.currentTime >= status.duration - 0.05;

  const toggle = () => {
    if (status.playing) {
      player.pause();
      return;
    }
    if (finished) player.seekTo(0);
    onPlay(id);
    player.play();
  };

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${status.playing ? 'Pause' : 'Play'} ${part.name}`}
        onPress={toggle}
        style={({ pressed }) => [styles.play, pressed && { opacity: 0.8 }]}>
        <Text style={styles.playIcon}>{status.playing ? '❚❚' : '▶'}</Text>
      </Pressable>
      <View style={{ flex: 1, gap: space(1.5) }}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{part.name}</Text>
          <Text style={styles.time} numberOfLines={1}>
            {fmt(status.currentTime)} / {fmt(status.duration)}
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    backgroundColor: '#fff',
    borderRadius: radius.pill,
    padding: space(2.5),
    paddingRight: space(5),
  },
  play: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { color: '#fff', fontSize: 15, fontFamily: fonts.bodyBold },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space(2),
    alignItems: 'baseline',
  },
  name: { fontSize: 15, fontFamily: fonts.bodyBold, color: colors.text, flexShrink: 1 },
  time: {
    flexShrink: 0,
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.brandSoft,
    overflow: 'hidden',
  },
  fill: { height: 5, backgroundColor: colors.brand },
});
