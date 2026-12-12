import { RouteProp, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../state/AppStore';
import { colors, fonts, radius, spacing } from '../../theme';

export function OtpScreen() {
  const { params } = useRoute<RouteProp<RootStackParamList, 'Otp'>>();
  const { actions } = useApp();
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(30);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string>();
  const input = useRef<any>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = () => {
    if (code.length !== 6) return;
    setLoading(true);
    setTimeout(() => actions.signIn(params.method, params.contact), 800);
  };

  return (
    <Screen keyboard footer={<Button title="Verify" onPress={verify} disabled={code.length !== 6} loading={loading} />}>
      <Header back title="Enter your code" subtitle={`Sent to ${params.contact}`} large />
      <Pressable onPress={() => input.current?.focus()} style={styles.row} accessibilityLabel="Verification code">
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={[styles.cell, code.length === i && styles.active]}>
            <Text variant="title" style={{ fontFamily: fonts.sansSemibold, fontSize: 24 }}>{code[i] ?? ''}</Text>
          </View>
        ))}
      </Pressable>
      <TextInput
        ref={input}
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        autoFocus
        style={styles.hidden}
        onSubmitEditing={verify}
      />
      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        {seconds > 0 ? <Muted>Resend code in 0:{seconds.toString().padStart(2, '0')}</Muted> : (
          <Button title="Resend code" kind="ghost" small style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => { setSeconds(30); setNotice('A new code is on its way.'); }} />
        )}
        {notice && <Text variant="small" color={colors.secondaryDeep}>{notice}</Text>}
        <Muted>Prototype: enter any 6 digits.</Muted>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.lg },
  cell: { flex: 1, aspectRatio: 0.82, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  active: { borderColor: colors.text, borderWidth: 1.5 },
  hidden: { position: 'absolute', opacity: 0, height: 1, width: 1 },
});
