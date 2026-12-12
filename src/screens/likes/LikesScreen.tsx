import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { FlatList, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Chip, ChipRow } from '../../components/Chip';
import { Header } from '../../components/Header';
import { Photo } from '../../components/Photo';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/States';
import { Muted, Text } from '../../components/Text';
import { VerificationBadges } from '../../components/Verification';
import { profileById } from '../../data/profiles';
import { explainChemistry } from '../../lib/chemistryEngine';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';
import { MatchModal } from '../discover/MatchModal';
import { timeAgo } from '../matches/MatchesScreen';

export function LikesScreen() {
  const nav = useNavigation();
  const { state, me, actions } = useApp();
  const [matched, setMatched] = useState<string>();
  const likes = state.incomingLikes.filter((l) => !state.blocked.includes(l.profileId));

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <Header title="Likes" subtitle={likes.length ? `${likes.length} ${likes.length === 1 ? 'person likes' : 'people like'} you. Take your time.` : 'People who like you appear here.'} />
      </View>
      <FlatList
        data={likes}
        keyExtractor={(l) => l.profileId}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl, gap: spacing.md }}
        ListEmptyComponent={<EmptyState icon="heart" title="No new likes yet" body="When someone likes you, you’ll see who they are and what they said. A complete profile with a few prompts gets noticed more." action="Improve my profile" onAction={() => nav.navigate('EditProfile')} />}
        renderItem={({ item: like }) => {
          const p = profileById(like.profileId);
          if (!p) return null;
          const chem = explainChemistry(me, p);
          return (
            <Card style={{ padding: 0, overflow: 'hidden' }} onPress={() => nav.navigate('ProfileDetail', { id: p.id, source: 'likes' })} accessibilityLabel={`${p.name} liked you. Open profile.`}>
              <View style={{ flexDirection: 'row' }}>
                <Photo source={p.photos[0]} style={{ width: 118, minHeight: 168, borderTopLeftRadius: radius.lg, borderBottomLeftRadius: radius.lg }} />
                <View style={{ flex: 1, padding: spacing.md, gap: 6 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <Text variant="heading">{p.name}, {p.age}</Text>
                    <Muted>{timeAgo(like.at)}</Muted>
                  </View>
                  <Muted>{p.area} · about {p.distanceKm} km</Muted>
                  <VerificationBadges v={p.verification} compact />
                  {like.note ? <Text variant="quote" style={{ fontSize: 15, lineHeight: 21 }} numberOfLines={3}>“{like.note}”</Text> : <Muted>Liked {like.likedWhat?.toLowerCase() ?? 'your profile'}</Muted>}
                  {chem.sharedInterests.length > 0 && <ChipRow>{chem.sharedInterests.slice(0, 2).map((i) => <Chip key={i} label={i} highlight size="sm" icon="heart" />)}</ChipRow>}
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: spacing.sm, padding: spacing.md, paddingTop: 0 }}>
                <Button title="Dismiss" kind="secondary" small style={{ flex: 1 }} onPress={() => actions.dismissLike(p.id)} />
                <Button title="Like back" icon="heart" small style={{ flex: 1.3 }} onPress={() => { actions.acceptLike(p.id); setMatched(p.id); }} />
              </View>
            </Card>
          );
        }}
      />
      <MatchModal me={me} them={matched ? profileById(matched) : undefined} onClose={() => setMatched(undefined)} onMessage={() => { const id = matched!; setMatched(undefined); nav.navigate('Chat', { id }); }} />
    </Screen>
  );
}
