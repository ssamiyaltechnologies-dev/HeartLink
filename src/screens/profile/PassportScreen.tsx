import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { Muted, Text } from '../../components/Text';
import { PassportRow } from '../../components/Verification';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

const POSES = ['Hold up three fingers next to your face', 'Touch your chin with one hand', 'Give a thumbs up beside your cheek'];

export function PassportScreen() {
  const { me, state, actions } = useApp();
  const v = me.verification;
  const [selfie, setSelfie] = useState(false);
  const [stage, setStage] = useState<'pose' | 'checking' | 'done'>('pose');
  const [pose] = useState(() => POSES[Math.floor(Math.random() * POSES.length)]);

  const runSelfie = () => {
    setStage('checking');
    setTimeout(() => {
      actions.updateMe({ verification: { ...me.verification, selfie: true } });
      setStage('done');
    }, 2200);
  };

  return (
    <Screen scroll>
      <Header back title="Connection Passport" subtitle="Separate checks, shown separately. Each one confirms one thing only." large />

      <Card style={{ gap: spacing.lg }}>
        <PassportRow icon="smartphone" title="Phone" tone={v.phone ? 'done' : 'todo'} status={v.phone ? 'Checked' : 'Not checked'}
          detail={v.phone ? 'You confirmed a working phone number with a one-time code.' : `You signed in with ${state.signInMethod === 'google' ? 'Google' : 'email'}. Add a phone number to complete this check.`} />
        <PassportRow icon="camera" title="Selfie" tone={v.selfie ? 'done' : 'todo'} status={v.selfie ? 'Checked' : 'Not checked'}
          detail={v.selfie ? 'A live selfie matched the photos on your profile.' : 'Take a quick posed selfie. It’s compared with your photos and never shown on your profile.'} />
        <PassportRow icon="check-circle" title="Profile review" tone={v.profile === 'verified' ? 'done' : v.profile === 'in-review' ? 'pending' : 'todo'}
          status={v.profile === 'verified' ? 'Reviewed' : v.profile === 'in-review' ? 'In review' : 'Not started'}
          detail={v.profile === 'verified' ? 'Our team checked your profile against community guidelines.' : 'A person on our team checks your profile follows the guidelines. Usually within a day.'} />
      </Card>

      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        {!v.selfie && <Button title="Verify with a selfie" icon="camera" onPress={() => { setStage('pose'); setSelfie(true); }} />}
        {!v.phone && <Button title="Add phone number" kind="secondary" icon="smartphone" onPress={() => actions.updateMe({ verification: { ...v, phone: true } })} />}
      </View>

      <View style={{ backgroundColor: colors.primarySoft, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.xl, gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Icon name="info" size={16} color={colors.primaryDeep} />
          <Text variant="bodyStrong" color={colors.primaryDeep}>What these checks don’t mean</Text>
        </View>
        <Text variant="small" color={colors.text}>Verification confirms specific things, like a working phone number or that photos match a live selfie. It doesn’t guarantee who someone is, their intentions or how they’ll behave. Always take your own precautions and meet in public places.</Text>
      </View>

      <Sheet visible={selfie} onClose={() => setSelfie(false)} title="Selfie check" subtitle="Prototype: no photo is taken. In the real app this opens the camera.">
        {stage === 'pose' && (
          <View style={{ gap: spacing.md }}>
            <Card style={{ backgroundColor: colors.background, alignItems: 'center', gap: spacing.sm }}>
              <Icon name="user" size={40} color={colors.muted} />
              <Text variant="subheading" center>{pose}</Text>
            </Card>
            <Muted>Your selfie is only used for this check. It’s never shown on your profile.</Muted>
            <Button title="Take selfie" icon="camera" onPress={runSelfie} />
          </View>
        )}
        {stage === 'checking' && (
          <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl }}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text variant="body">Comparing with your photos…</Text>
          </View>
        )}
        {stage === 'done' && (
          <View style={{ gap: spacing.md, alignItems: 'center' }}>
            <Icon name="check-circle" size={40} color={colors.secondaryDeep} />
            <Text variant="heading" center>Selfie check complete</Text>
            <Muted center>Your profile now shows the selfie indicator.</Muted>
            <Button title="Done" onPress={() => setSelfie(false)} style={{ alignSelf: 'stretch' }} />
          </View>
        )}
      </Sheet>
    </Screen>
  );
}
