import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Header } from '../../components/Header';
import { Avatar } from '../../components/Photo';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/States';
import { Muted, Text } from '../../components/Text';
import { profileById } from '../../data/profiles';
import { useApp } from '../../state/AppStore';
import { colors, spacing } from '../../theme';

export function timeAgo(t: number) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export function MatchesScreen() {
  const nav = useNavigation();
  const { state } = useApp();
  const matches = [...state.matches].sort((a, b) => (b.messages.at(-1)?.at ?? b.matchedAt) - (a.messages.at(-1)?.at ?? a.matchedAt));
  const fresh = matches.filter((m) => !m.messages.some((x) => x.from !== 'system'));
  const convos = matches.filter((m) => m.messages.some((x) => x.from !== 'system'));

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: spacing.lg }}><Header title="Matches" subtitle="People who liked you back." /></View>
      {!matches.length ? (
        <EmptyState icon="message-circle" title="No matches yet" body="When you and someone both like each other, they’ll appear here and you can start talking." action="Go to Discover" onAction={() => nav.navigate('Tabs', { screen: 'Discover' } as never)} />
      ) : (
        <FlatList
          data={convos}
          keyExtractor={(m) => m.profileId}
          contentContainerStyle={{ paddingBottom: spacing.xxxl }}
          ListHeaderComponent={fresh.length ? (
            <View style={{ marginBottom: spacing.md }}>
              <Text variant="label" style={{ paddingHorizontal: spacing.lg, marginBottom: spacing.sm }}>New matches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
                {fresh.map((m) => {
                  const p = profileById(m.profileId)!;
                  return (
                    <Pressable key={m.profileId} onPress={() => nav.navigate('Chat', { id: p.id })} accessibilityLabel={`New match ${p.name}`} style={{ alignItems: 'center', gap: 6 }}>
                      <Avatar source={p.photos[0]} size={68} ring />
                      <Text variant="small" color={colors.text}>{p.name}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : undefined}
          ListEmptyComponent={<Muted center style={{ padding: spacing.lg }}>Say hello to your new matches above.</Muted>}
          renderItem={({ item: m }) => {
            const p = profileById(m.profileId)!;
            const last = [...m.messages].reverse().find((x) => x.from !== 'system');
            const preview = last ? `${last.from === 'me' ? 'You: ' : ''}${last.kind === 'plan' ? 'Suggested a plan' : last.text}` : '';
            return (
              <Pressable onPress={() => nav.navigate('Chat', { id: p.id })} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.card }]} accessibilityLabel={`Conversation with ${p.name}. ${m.unread ? `${m.unread} unread.` : ''} ${preview}`}>
                <Avatar source={p.photos[0]} size={56} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text variant="bodyStrong">{p.name}</Text>
                    <Muted>{last ? timeAgo(last.at) : ''}</Muted>
                  </View>
                  <Text variant="small" numberOfLines={1} color={m.unread ? colors.text : colors.muted} style={m.unread ? { fontFamily: 'Inter_600SemiBold' } : undefined}>{preview}</Text>
                </View>
                {!!m.unread && <View style={styles.dot} />}
              </Pressable>
            );
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
});
