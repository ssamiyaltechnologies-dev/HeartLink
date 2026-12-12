import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { View } from 'react-native';
import { Button, IconButton } from '../../components/Button';
import { Card } from '../../components/Card';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Photo } from '../../components/Photo';
import { ListRow, ProgressBar } from '../../components/Rows';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { intentionLabel } from '../../data/options';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

export function completeness(me: ReturnType<typeof useApp>['me']) {
  const checks: [boolean, string][] = [
    [me.photos.length >= 3, 'Add at least 3 photos'],
    [me.prompts.length >= 2, 'Answer 2 or more prompts'],
    [me.interests.length >= 5, 'Pick 5 or more interests'],
    [me.intro.trim().length >= 80, 'Write an intro of 80+ characters'],
    [!!me.job, 'Add your work'],
    [me.verification.selfie, 'Verify with a selfie'],
  ];
  const done = checks.filter(([ok]) => ok).length;
  return { ratio: done / checks.length, next: checks.find(([ok]) => !ok)?.[1] };
}

export function ProfileScreen() {
  const nav = useNavigation();
  const { me, state } = useApp();
  const comp = completeness(me);
  const v = me.verification;
  const passportCount = [v.phone, v.selfie, v.profile === 'verified'].filter(Boolean).length;

  return (
    <Screen scroll>
      <Header title="Profile" right={<IconButton icon="settings" label="Settings" onPress={() => nav.navigate('Settings')} />} />
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <View>
          {me.photos[0] !== undefined
            ? <Photo source={me.photos[0]} style={{ width: 132, height: 160, borderRadius: radius.xl }} label="Your main photo" />
            : <View style={{ width: 132, height: 160, borderRadius: radius.xl, backgroundColor: colors.secondarySoft }} />}
        </View>
        <Text variant="title">{me.name}, {me.age}</Text>
        <Muted>{me.area} · {intentionLabel(me.intention)}</Muted>
        {state.settings.paused && <Text variant="small" color={colors.primaryDeep} style={{ fontFamily: 'Inter_600SemiBold' }}>Profile paused</Text>}
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
          <Button title="Edit profile" icon="edit-2" small onPress={() => nav.navigate('EditProfile')} />
          <Button title="Preview" icon="eye" kind="secondary" small onPress={() => nav.navigate('ProfilePreview')} />
        </View>
      </View>

      {comp.ratio < 1 && (
        <Card style={{ marginTop: spacing.xl, gap: spacing.sm }} onPress={() => nav.navigate(comp.next === 'Verify with a selfie' ? 'Passport' : 'EditProfile')}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyStrong">Profile strength</Text>
            <Muted>{Math.round(comp.ratio * 100)}%</Muted>
          </View>
          <ProgressBar progress={comp.ratio} />
          <Muted>Next: {comp.next}</Muted>
        </Card>
      )}

      <Card style={{ marginTop: spacing.md, gap: spacing.sm }} onPress={() => nav.navigate('Passport')} accessibilityLabel="Connection Passport">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.secondarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="book" size={18} color={colors.secondaryDeep} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="subheading">Connection Passport</Text>
            <Muted>{passportCount} of 3 checks complete</Muted>
          </View>
          <Icon name="chevron-right" size={18} color={colors.muted} />
        </View>
      </Card>

      <View style={{ marginTop: spacing.lg, backgroundColor: colors.card, borderRadius: radius.lg, paddingHorizontal: spacing.md }}>
        <ListRow icon="sliders" title="Discover preferences" onPress={() => nav.navigate('Preferences')} />
        <ListRow icon="life-buoy" title="Safety centre" onPress={() => nav.navigate('Safety')} />
        <ListRow icon="settings" title="Settings & privacy" onPress={() => nav.navigate('Settings')} last />
      </View>
    </Screen>
  );
}
