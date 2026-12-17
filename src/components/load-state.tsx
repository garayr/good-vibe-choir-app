import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, space } from '@/theme';

export function Loading() {
  return (
    <View style={styles.box}>
      <ActivityIndicator color={colors.brand} />
    </View>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.box}>
      <Text style={styles.text}>Couldn't load this. Check your connection and try again.</Text>
      <Text style={styles.detail}>{message}</Text>
      <Pressable onPress={onRetry} style={styles.button} accessibilityRole="button">
        <Text style={styles.buttonText}>TRY AGAIN</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.card,
    padding: space(6),
    alignItems: 'center',
    gap: space(3),
  },
  text: { fontFamily: fonts.bodyBold, color: colors.text, textAlign: 'center' },
  detail: { fontFamily: fonts.body, color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  button: {
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: space(3),
    paddingHorizontal: space(6),
  },
  buttonText: { color: '#fff', fontFamily: fonts.bodyBold, letterSpacing: 1 },
});
