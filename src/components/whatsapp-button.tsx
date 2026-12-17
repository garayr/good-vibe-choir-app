import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { hasRealWhatsappLink, type Location } from '@/data/locations';
import { colors, fonts, radius, space } from '@/theme';

export function WhatsappButton({ location }: { location: Location }) {
  const [showNotice, setShowNotice] = useState(false);
  const ready = hasRealWhatsappLink(location);

  return (
    <View>
      <Pressable
        accessibilityRole="link"
        onPress={() => (ready ? Linking.openURL(location.whatsappUrl) : setShowNotice(true))}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}>
        <Text style={styles.icon}>💬</Text>
        <Text style={styles.label}>{location.name.toUpperCase()} WHATSAPP GROUP</Text>
      </Pressable>
      {!ready && (
        <Text style={[styles.placeholder, showNotice && styles.placeholderStrong]}>
          {showNotice ? 'Link coming soon. ' : ''}Placeholder: the group invite link hasn't been
          added yet.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(2),
    backgroundColor: colors.whatsapp,
    borderRadius: radius.pill,
    paddingVertical: space(3.5),
    paddingHorizontal: space(5),
  },
  icon: { fontSize: 16 },
  label: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 14, letterSpacing: 0.8 },
  placeholder: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'center',
    marginTop: space(2),
  },
  placeholderStrong: { color: colors.warning, fontFamily: fonts.bodyBold },
});
