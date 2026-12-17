import { Image } from 'expo-image';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Sunburst } from '@/components/sunburst';
import { DEMO_CODE, useAuth } from '@/lib/auth';
import { isDemoMode } from '@/lib/supabase';
import { colors, fonts, radius, space } from '@/theme';

type Step = 'email' | 'code' | 'password';

export default function SignIn() {
  const auth = useAuth();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleanEmail = email.trim().toLowerCase();
  const emailLooksOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e: any) {
      setError(e?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const sendCode = () =>
    run(async () => {
      await auth.sendCode(cleanEmail);
      setCode('');
      setStep('code');
    });

  return (
    <Sunburst>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
            <View style={styles.card}>
              <Image
                source={require('../../assets/images/logo.png')}
                style={styles.logo}
                contentFit="contain"
                accessibilityLabel="The Good Vibe Choir logo"
              />
              <Text style={styles.heading}>Members' area</Text>

              {step === 'email' && (
                <>
                  <Text style={styles.body}>
                    Enter the email address you registered with the choir. We'll send you a 6-digit
                    code to sign in. No password needed.
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="none"
                    autoComplete="email"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    returnKeyType="send"
                    onSubmitEditing={() => emailLooksOk && sendCode()}
                    style={styles.input}
                  />
                  <PrimaryButton
                    label="EMAIL ME A CODE"
                    onPress={sendCode}
                    disabled={!emailLooksOk || busy}
                    busy={busy}
                  />
                </>
              )}

              {step === 'code' && (
                <>
                  <Text style={styles.body}>
                    We've sent a code to <Text style={styles.bold}>{cleanEmail}</Text>. It can take
                    a minute to arrive, so check your junk folder too.
                  </Text>
                  <TextInput
                    value={code}
                    onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    textContentType="oneTimeCode"
                    autoComplete="one-time-code"
                    maxLength={6}
                    style={[styles.input, styles.codeInput]}
                  />
                  <PrimaryButton
                    label="SIGN IN"
                    onPress={() => run(() => auth.verifyCode(cleanEmail, code))}
                    disabled={code.length !== 6 || busy}
                    busy={busy}
                  />
                  <View style={styles.links}>
                    <TextLink label="Send a new code" onPress={sendCode} disabled={busy} />
                    <TextLink
                      label="Use a different email"
                      onPress={() => {
                        setError(null);
                        setStep('email');
                      }}
                    />
                  </View>
                </>
              )}

              {step === 'password' && (
                <>
                  <Text style={styles.body}>
                    Password sign-in is for the app store review account only. Choir members should
                    use the email code.
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Email"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={styles.input}
                  />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Password"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry
                    style={styles.input}
                  />
                  <PrimaryButton
                    label="SIGN IN"
                    onPress={() => run(() => auth.signInWithPassword(cleanEmail, password))}
                    disabled={!emailLooksOk || !password || busy}
                    busy={busy}
                  />
                  <TextLink
                    label="Back to email code"
                    onPress={() => {
                      setError(null);
                      setStep('email');
                    }}
                  />
                </>
              )}

              {error && <Text style={styles.error}>{error}</Text>}

              {isDemoMode && (
                <View style={styles.demo}>
                  <Text style={styles.demoText}>
                    Demo mode: the online member list isn't connected yet. Use any email and the
                    code {DEMO_CODE}.
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.footer}>
              Not a member yet? Find your nearest choir at thegoodvibechoir.com
            </Text>
            {step === 'email' && (
              <Pressable onPress={() => setStep('password')} accessibilityRole="button">
                <Text style={styles.review}>App review sign-in</Text>
              </Pressable>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Sunburst>
  );
}

function PrimaryButton({
  label,
  onPress,
  disabled,
  busy,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.buttonDisabled,
        pressed && { backgroundColor: colors.brandDark },
      ]}>
      {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{label}</Text>}
    </Pressable>
  );
}

function TextLink({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" hitSlop={8}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: space(5), paddingTop: space(8), gap: space(4), paddingBottom: space(12) },
  card: {
    backgroundColor: colors.card,
    padding: space(6),
    alignItems: 'center',
    gap: space(3.5),
  },
  logo: { width: 120, height: 117 },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 30,
    color: colors.brand,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    textAlign: 'center',
  },
  bold: { fontFamily: fonts.bodyBold },
  input: {
    alignSelf: 'stretch',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: space(5),
    paddingVertical: space(3.5),
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
  },
  codeInput: {
    textAlign: 'center',
    fontSize: 26,
    letterSpacing: 8,
    fontFamily: fonts.bodyBold,
  },
  button: {
    alignSelf: 'stretch',
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: space(4),
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 15, letterSpacing: 1.2 },
  links: { gap: space(3), alignItems: 'center' },
  link: {
    color: colors.brand,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  error: {
    color: '#B3261E',
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    textAlign: 'center',
  },
  demo: {
    alignSelf: 'stretch',
    backgroundColor: colors.warningSoft,
    borderRadius: radius.sm,
    padding: space(3),
  },
  demoText: {
    color: colors.warning,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    textAlign: 'center',
  },
  footer: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.text,
    textAlign: 'center',
    backgroundColor: colors.card,
    padding: space(3),
  },
  review: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.text,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
