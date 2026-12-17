import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Sunburst } from '@/components/sunburst';
import { LOCATIONS } from '@/data/locations';
import { useAuth } from '@/lib/auth';
import { colors, fonts, radius, space } from '@/theme';

export default function ChooseLocation() {
  const { email, signOut } = useAuth();
  return (
    <Sunburst>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.page}>
          <View style={styles.card}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="The Good Vibe Choir logo"
            />
            <Text style={styles.heading}>Come as you are, leave singing!</Text>
            <Text style={styles.sub}>
              Pick your choir to see its songs, sheet music and practice tracks.
            </Text>
          </View>

          <View style={styles.pills}>
            {LOCATIONS.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/location/[locationId]',
                    params: { locationId: item.id },
                  })
                }
                style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
                <Text style={styles.pillText}>{item.name.toUpperCase()}</Text>
                <Text style={styles.pillMeta}>{item.rehearsal}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.account}>
            <Text style={styles.accountText}>Signed in as {email}</Text>
            <Pressable onPress={signOut} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.signOut}>Sign out</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Sunburst>
  );
}

const styles = StyleSheet.create({
  page: { padding: space(5), gap: space(6), paddingBottom: space(12) },
  card: {
    backgroundColor: colors.card,
    padding: space(6),
    alignItems: 'center',
    gap: space(2),
  },
  logo: { width: 130, height: 127, marginBottom: space(2) },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 30,
    lineHeight: 34,
    color: colors.brand,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    textAlign: 'center',
  },
  pills: { gap: space(3.5) },
  pill: {
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: space(4),
    paddingHorizontal: space(6),
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  pressed: { backgroundColor: colors.brandDark },
  pillText: { fontFamily: fonts.bodyBold, color: '#fff', fontSize: 16, letterSpacing: 1.2 },
  account: {
    backgroundColor: colors.card,
    padding: space(4),
    alignItems: 'center',
    gap: space(1.5),
  },
  accountText: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  signOut: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.brand,
    textDecorationLine: 'underline',
  },
  pillMeta: { fontFamily: fonts.body, color: '#F8EAE7', fontSize: 12, marginTop: 2 },
});
