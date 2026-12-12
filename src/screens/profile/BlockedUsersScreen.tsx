import React from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { Avatar } from '../../components/Photo';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/States';
import { Muted, Text } from '../../components/Text';
import { profileById } from '../../data/profiles';
import { useApp } from '../../state/AppStore';
import { colors, spacing } from '../../theme';

export function BlockedUsersScreen() {
  const { state, actions } = useApp();
  return (
    <Screen scroll>
      <Header back title="Blocked people" />
      {!state.blocked.length ? (
        <EmptyState icon="slash" title="No one blocked" body="People you block can’t see you or contact you. You can block from any profile or chat." />
      ) : state.blocked.map((id) => {
        const p = profileById(id);
        if (!p) return null;
        return (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Avatar source={p.photos[0]} size={44} />
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{p.name}</Text>
              <Muted>Blocked</Muted>
            </View>
            <Button title="Unblock" kind="secondary" small onPress={() => actions.unblock(id)} />
          </View>
        );
      })}
      <Muted style={{ marginTop: spacing.lg }}>Unblocking doesn’t restore a match or conversation.</Muted>
    </Screen>
  );
}
