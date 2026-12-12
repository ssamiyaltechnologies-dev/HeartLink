import React from 'react';
import { View } from 'react-native';
import { BrandMark } from '../../components/Brand';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { useApp } from '../../state/AppStore';
import { spacing } from '../../theme';

export function AccountStatusScreen() {
  const { state, actions } = useApp();
  const at = state.deletionRequestedAt ?? Date.now();
  const deleteOn = new Date(at + 30 * 86400_000).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <Screen style={{ justifyContent: 'center' }} footer={
      <View style={{ gap: spacing.sm }}>
        <Button title="Restore my account" onPress={actions.restoreAccount} />
        <Button title="Keep deletion and sign out" kind="ghost" onPress={actions.signOut} />
        <Button title="Demo: delete now and start over" kind="ghost" small onPress={actions.reset} />
      </View>
    }>
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <BrandMark size={56} />
        <Text variant="title" center>Your account is scheduled for deletion</Text>
        <Muted center style={{ fontSize: 15, lineHeight: 22 }}>Your profile is hidden. It will be permanently deleted on {deleteOn}. Restore it before then to keep your profile, photos, matches and chats exactly as they were.</Muted>
      </View>
    </Screen>
  );
}
