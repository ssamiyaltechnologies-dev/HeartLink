import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Header } from '../../components/Header';
import { SectionTitle } from '../../components/Prompt';
import { ListRow, ToggleRow } from '../../components/Rows';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { Muted, Text } from '../../components/Text';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

const Group = ({ children }: { children: React.ReactNode }) => <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, paddingHorizontal: spacing.md }}>{children}</View>;

export function SettingsScreen() {
  const nav = useNavigation();
  const { state, actions } = useApp();
  const s = state.settings;
  const [sheet, setSheet] = useState<'pause' | 'delete' | 'signout' | null>(null);
  const [confirmText, setConfirmText] = useState('');

  return (
    <Screen scroll>
      <Header back title="Settings" />

      <SectionTitle>Account</SectionTitle>
      <Group>
        <ListRow icon="user" title="Edit profile" onPress={() => nav.navigate('EditProfile')} />
        <ListRow icon="sliders" title="Discover preferences" onPress={() => nav.navigate('Preferences')} />
        <ListRow icon="book" title="Connection Passport" onPress={() => nav.navigate('Passport')} />
        <ListRow icon="at-sign" title="Signed in with" value={state.signInMethod === 'google' ? 'Google' : state.signInMethod === 'email' ? 'Email' : 'Phone'} detail={state.contact} onPress={() => {}} last />
      </Group>

      <SectionTitle>Privacy</SectionTitle>
      <Group>
        <ToggleRow icon="map-pin" title="Show my neighbourhood" detail="Others see your area, like “Banjara Hills”." value={s.showArea} onChange={(v) => actions.setSettings({ showArea: v })} />
        <ToggleRow icon="navigation" title="Show approximate distance" detail="Rounded to the nearest km. Never your exact location." value={s.shareApproxLocation} onChange={(v) => actions.setSettings({ shareApproxLocation: v })} />
        <ToggleRow icon="check-square" title="Read receipts" value={s.readReceipts} onChange={(v) => actions.setSettings({ readReceipts: v })} />
        <ListRow icon="slash" title="Blocked people" value={state.blocked.length ? String(state.blocked.length) : undefined} onPress={() => nav.navigate('BlockedUsers')} last />
      </Group>

      <SectionTitle>Notifications</SectionTitle>
      <Group>
        <ToggleRow icon="sun" title="Daily 5 is ready" value={s.notifyDaily5} onChange={(v) => actions.setSettings({ notifyDaily5: v })} />
        <ToggleRow icon="heart" title="New likes and matches" value={s.notifyMatches} onChange={(v) => actions.setSettings({ notifyMatches: v })} />
        <ToggleRow icon="message-circle" title="Messages" value={s.notifyMessages} onChange={(v) => actions.setSettings({ notifyMessages: v })} />
        <ToggleRow icon="map" title="Plans and check-ins" value={s.notifyPlans} onChange={(v) => actions.setSettings({ notifyPlans: v })} last />
      </Group>

      <SectionTitle>Support</SectionTitle>
      <Group>
        <ListRow icon="life-buoy" title="Safety centre" onPress={() => nav.navigate('Safety')} last />
      </Group>

      <SectionTitle>Manage</SectionTitle>
      <Group>
        <ListRow icon={s.paused ? 'play-circle' : 'pause-circle'} title={s.paused ? 'Resume my profile' : 'Pause my profile'} detail={s.paused ? 'You’re hidden from Discover.' : 'Hide from Discover. Matches and chats stay.'} onPress={() => (s.paused ? actions.setSettings({ paused: false }) : setSheet('pause'))} />
        <ListRow icon="log-out" title="Sign out" onPress={() => setSheet('signout')} />
        <ListRow icon="trash-2" title="Delete account" danger onPress={() => setSheet('delete')} last />
      </Group>
      <Muted center style={{ marginTop: spacing.xl }}>Chemistry prototype 0.1 · Hyderabad</Muted>

      <Sheet visible={sheet === 'pause'} onClose={() => setSheet(null)} title="Pause your profile?" subtitle="You won’t appear in anyone’s Daily 5. Your matches, chats and plans are kept, and you can resume anytime.">
        <Button title="Pause profile" kind="dark" onPress={() => { actions.setSettings({ paused: true }); setSheet(null); }} />
      </Sheet>
      <Sheet visible={sheet === 'signout'} onClose={() => setSheet(null)} title="Sign out?" subtitle="Your profile stays visible. Sign in again anytime.">
        <Button title="Sign out" kind="dark" onPress={() => { setSheet(null); actions.signOut(); }} />
      </Sheet>
      <Sheet visible={sheet === 'delete'} onClose={() => { setSheet(null); setConfirmText(''); }} title="Delete your account?" subtitle="Your profile is hidden right away and permanently deleted after 30 days. Sign in within 30 days to restore it.">
        <View style={{ gap: spacing.md }}>
          <Text variant="small" color={colors.text}>Need a break instead? Pausing keeps your matches and chats.</Text>
          <Button title="Pause instead" kind="secondary" onPress={() => { actions.setSettings({ paused: true }); setSheet(null); }} />
          <Field label="Type DELETE to confirm" value={confirmText} onChangeText={setConfirmText} autoCapitalize="characters" />
          <Button title="Delete my account" kind="danger" disabled={confirmText.trim() !== 'DELETE'} onPress={() => { setSheet(null); setConfirmText(''); actions.requestDeletion(); }} />
        </View>
      </Sheet>
    </Screen>
  );
}
