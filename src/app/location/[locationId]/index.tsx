import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Sunburst } from '@/components/sunburst';
import { WhatsappButton } from '@/components/whatsapp-button';
import { getLocation } from '@/data/locations';
import { fetchSongsForLocation, useLoad } from '@/data/catalogue';
import { Loading, LoadError } from '@/components/load-state';
import { colors, fonts, radius, space } from '@/theme';

export default function LocationScreen() {
  const { locationId } = useLocalSearchParams<{ locationId: string }>();
  const location = getLocation(locationId);
  const [query, setQuery] = useState('');

  const songsLoad = useLoad(() => fetchSongsForLocation(locationId ?? ''), [locationId]);

  const songs = useMemo(() => {
    const all = songsLoad.data ?? [];
    const q = query.trim().toLowerCase();
    return q ? all.filter((s) => `${s.title} ${s.artist}`.toLowerCase().includes(q)) : all;
  }, [songsLoad.data, query]);

  if (!location) {
    return <Text style={{ padding: space(4) }}>Location not found.</Text>;
  }

  return (
    <Sunburst>
      <Stack.Screen options={{ title: location.name }} />
      <FlatList
        data={songs}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={songsLoad.loading && !!songsLoad.data}
            onRefresh={songsLoad.reload}
            tintColor={colors.brand}
          />
        }
        ListHeaderComponent={
          <View style={{ gap: space(4), marginBottom: space(1) }}>
            <View style={styles.info}>
              <Text style={styles.infoTitle}>{location.name}</Text>
              <Text style={styles.infoVenue}>{location.venue}</Text>
              <Text style={styles.infoLine}>{location.address}</Text>
              <Text style={styles.infoLine}>{location.rehearsal}</Text>
              <Text style={styles.infoLine}>Led by {location.leaders}</Text>
              <View style={{ marginTop: space(4), alignSelf: 'stretch' }}>
                <WhatsappButton location={location} />
              </View>
            </View>
            <View style={styles.songsHeader}>
              <Text style={styles.section}>Songs we're learning</Text>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search songs"
                placeholderTextColor={colors.textMuted}
                style={styles.search}
                clearButtonMode="while-editing"
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          songsLoad.loading ? (
            <Loading />
          ) : songsLoad.error ? (
            <LoadError message={songsLoad.error} onRetry={songsLoad.reload} />
          ) : (
            <Text style={styles.empty}>
              {query
                ? `No songs match “${query}”.`
                : 'No songs have been added for this choir yet.'}
            </Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/location/[locationId]/song/[songId]',
                params: { locationId: location.id, songId: item.id },
              })
            }
            style={({ pressed }) => [styles.song, pressed && { opacity: 0.75 }]}>
            <View style={styles.noteCircle}>
              <Text style={styles.note}>♪</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.songTitle}>{item.title}</Text>
              <Text style={styles.songMeta}>
                {[item.artist, item.key && `Key of ${item.key}`].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
      />
    </Sunburst>
  );
}

const styles = StyleSheet.create({
  list: { padding: space(5), gap: space(2.5), paddingBottom: space(12) },
  info: {
    backgroundColor: colors.card,
    padding: space(6),
    alignItems: 'center',
    gap: space(1),
  },
  infoTitle: {
    fontFamily: fonts.heading,
    color: colors.brand,
    fontSize: 32,
    letterSpacing: -0.5,
    marginBottom: space(1),
  },
  infoVenue: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 },
  infoLine: { fontFamily: fonts.body, color: colors.text, fontSize: 14, textAlign: 'center' },
  songsHeader: {
    backgroundColor: colors.card,
    padding: space(4),
    gap: space(3),
  },
  section: {
    fontFamily: fonts.heading,
    fontSize: 22,
    color: colors.brand,
    textAlign: 'center',
  },
  search: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: space(4),
    paddingVertical: space(2.5),
    fontSize: 15,
    fontFamily: fonts.body,
    color: colors.text,
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: space(4),
    fontFamily: fonts.body,
  },
  song: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    backgroundColor: colors.card,
    padding: space(4),
  },
  noteCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { fontSize: 18, color: '#fff' },
  songTitle: { fontSize: 16, fontFamily: fonts.bodyBold, color: colors.text },
  songMeta: { fontSize: 13, fontFamily: fonts.body, color: colors.textMuted, marginTop: 2 },
  chevron: { fontSize: 26, color: colors.brand },
});
