import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../components/Brand';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Sheet, SheetOption } from '../../components/Sheet';
import { Muted, Text } from '../../components/Text';
import { PHOTOS } from '../../data/photos';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

function Check({ checked, onToggle, children }: { checked: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onToggle} accessibilityRole="checkbox" accessibilityState={{ checked }} style={styles.check} hitSlop={6}>
      <View style={[styles.box, checked && { backgroundColor: colors.text, borderColor: colors.text }]}>
        {checked && <Icon name="check" size={14} color={colors.white} />}
      </View>
      <Text variant="small" color={colors.text} style={{ flex: 1 }}>{children}</Text>
    </Pressable>
  );
}

export function WelcomeScreen() {
  const nav = useNavigation();
  const { actions } = useApp();
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [showError, setShowError] = useState(false);
  const [googleSheet, setGoogleSheet] = useState(false);
  const ready = adult && terms;

  const go = (fn: () => void) => () => {
    if (!ready) { setShowError(true); return; }
    fn();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.collage}>
        <Image source={PHOTOS[0]} style={[styles.tile, { left: -20, top: 40, transform: [{ rotate: '-6deg' }] }]} />
        <Image source={PHOTOS[3]} style={[styles.tile, { right: -10, top: 10, transform: [{ rotate: '5deg' }] }]} />
        <Image source={PHOTOS[6]} style={[styles.tile, styles.center]} />
        <LinearGradient colors={['rgba(247,243,236,0)', colors.background]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0.45 }} end={{ x: 0, y: 1 }} />
      </View>
      <SafeAreaView edges={['bottom']} style={styles.body}>
        <BrandMark size={44} />
        <Text variant="display" style={{ marginTop: spacing.sm }}>Meet people beyond their photographs.</Text>
        <Muted style={{ fontSize: 15, lineHeight: 22, marginTop: spacing.xs }}>Five thoughtful introductions a day in Hyderabad, with the reasons you might click.</Muted>

        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          <Check checked={adult} onToggle={() => { setAdult(!adult); setShowError(false); }}>I confirm I am 18 or older.</Check>
          <Check checked={terms} onToggle={() => { setTerms(!terms); setShowError(false); }}>I agree to the Terms and Privacy Policy, and to treat people with respect.</Check>
          {showError && !ready && <Text variant="small" color={colors.danger}>Please confirm both to continue.</Text>}
        </View>

        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          <Button title="Continue with phone" icon="smartphone" onPress={go(() => nav.navigate('SignIn', { method: 'phone' }))} />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button title="Email" kind="secondary" icon="mail" style={{ flex: 1 }} onPress={go(() => nav.navigate('SignIn', { method: 'email' }))} />
            <Button title="Google" kind="secondary" icon="globe" style={{ flex: 1 }} onPress={go(() => setGoogleSheet(true))} />
          </View>
        </View>
      </SafeAreaView>

      <Sheet visible={googleSheet} onClose={() => setGoogleSheet(false)} title="Continue with Google" subtitle="Prototype mode. Real Google sign-in connects through Supabase Auth later.">
        <SheetOption icon="user" label="Use demo account" detail="demo.user@gmail.com" onPress={() => { setGoogleSheet(false); actions.signIn('google', 'demo.user@gmail.com'); }} />
        <SheetOption icon="x" label="Cancel" onPress={() => setGoogleSheet(false)} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  collage: { height: '38%', overflow: 'hidden' },
  tile: { position: 'absolute', width: 150, height: 200, borderRadius: radius.lg },
  center: { alignSelf: 'center', top: 60, width: 170, height: 226, borderWidth: 4, borderColor: colors.card },
  body: { flex: 1, paddingHorizontal: spacing.lg, justifyContent: 'flex-end', paddingBottom: spacing.md },
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 32 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
});
