import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, IconButton } from '../../components/Button';
import { ProfileView } from '../../components/ProfileView';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/States';
import { Text } from '../../components/Text';
import { profileById } from '../../data/profiles';
import { explainChemistry } from '../../lib/chemistryEngine';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../state/AppStore';
import { colors, spacing } from '../../theme';
import { SafetyActions } from '../matches/SafetyActions';
import { MatchModal } from './MatchModal';

export function ProfileDetailScreen() {
  const nav = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'ProfileDetail'>>();
  const { me, state, actions } = useApp();
  const [menu, setMenu] = useState(false);
  const [matched, setMatched] = useState(false);
  const p = profileById(params.id);
  const like = state.incomingLikes.find((l) => l.profileId === params.id);
  const isMatch = state.matches.some((m) => m.profileId === params.id);

  if (!p || state.blocked.includes(p.id)) {
    return <Screen><EmptyState icon="user-x" title="Profile unavailable" body="This profile is no longer available." action="Go back" onAction={() => nav.goBack()} /></Screen>;
  }

  const footer = params.source === 'likes' && like && !isMatch ? (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <Button title="Dismiss" kind="secondary" style={{ flex: 1 }} onPress={() => { actions.dismissLike(p.id); nav.goBack(); }} />
      <Button title="Like back" icon="heart" style={{ flex: 1.4 }} onPress={() => { actions.acceptLike(p.id); setMatched(true); }} />
    </View>
  ) : isMatch ? <Button title={`Message ${p.name}`} icon="send" onPress={() => nav.navigate('Chat', { id: p.id })} /> : undefined;

  return (
    <Screen padded={false} footer={footer} edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
        <IconButton icon="chevron-down" label="Close profile" onPress={() => nav.goBack()} />
        <Text variant="subheading">{p.name}</Text>
        <IconButton icon="more-horizontal" label="Safety options" onPress={() => setMenu(true)} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl }}>
        {like?.note && params.source === 'likes' && (
          <View style={{ backgroundColor: colors.primarySoft, borderRadius: 18, padding: spacing.md, marginBottom: spacing.md }}>
            <Text variant="label" color={colors.primaryDeep}>{p.name} liked {like.likedWhat?.toLowerCase() ?? 'your profile'}</Text>
            <Text variant="quote" style={{ fontSize: 18, marginTop: 4 }}>“{like.note}”</Text>
          </View>
        )}
        <ProfileView profile={p} chemistry={explainChemistry(me, p)} />
      </ScrollView>
      <SafetyActions profile={p} visible={menu} onClose={() => setMenu(false)} isMatch={isMatch} onDone={() => nav.goBack()} />
      <MatchModal me={me} them={matched ? p : undefined} onClose={() => { setMatched(false); nav.goBack(); }} onMessage={() => { setMatched(false); nav.navigate('Chat', { id: p.id }); }} />
    </Screen>
  );
}
