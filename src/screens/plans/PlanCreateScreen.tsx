import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '../../components/Button';
import { Chip, ChipRow } from '../../components/Chip';
import { Field } from '../../components/Field';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Avatar, Photo } from '../../components/Photo';
import { ToggleRow } from '../../components/Rows';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/States';
import { Muted, Text } from '../../components/Text';
import { PLACES, TIME_SLOTS } from '../../data/places';
import { profileById } from '../../data/profiles';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

export function PlanCreateScreen() {
  const nav = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'PlanCreate'>>();
  const { state, actions } = useApp();
  const [who, setWho] = useState(params.profileId);
  const [placeId, setPlaceId] = useState(params.placeId);
  const [when, setWhen] = useState<string>();
  const [checkIn, setCheckIn] = useState(true);
  const [share, setShare] = useState(false);
  const [contact, setContact] = useState('');

  if (!state.matches.length) {
    return (
      <Screen>
        <Header back title="Suggest a plan" />
        <EmptyState icon="users" title="Match first, then plan" body="Plans are for people you’ve matched and chatted with. Start with today’s five." action="Go to Discover" onAction={() => { nav.goBack(); nav.navigate('Tabs', { screen: 'Discover' } as never); }} />
      </Screen>
    );
  }

  const ready = who && placeId && when && (!share || contact.trim().length >= 2);
  const submit = () => {
    if (!ready) return;
    actions.proposePlan({ profileId: who!, placeId: placeId!, when: when!, checkInReminder: checkIn, trustedContact: share ? contact.trim() : undefined });
    nav.goBack();
    nav.navigate('Chat', { id: who! });
  };

  return (
    <Screen scroll keyboard footer={<Button title="Send suggestion" icon="send" disabled={!ready} onPress={submit} />}>
      <Header back title="Suggest a plan" subtitle="They’ll get it in your chat and can accept or suggest something else." large />

      <Text variant="label" style={styles.label}>With</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {state.matches.map((m) => {
          const p = profileById(m.profileId)!;
          const on = who === p.id;
          return (
            <Pressable key={p.id} onPress={() => setWho(p.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={p.name} style={{ alignItems: 'center', gap: 4, opacity: who && !on ? 0.5 : 1 }}>
              <Avatar source={p.photos[0]} size={58} ring={on} />
              <Text variant="small" color={colors.text}>{p.name}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text variant="label" style={styles.label}>Where</Text>
      <View style={{ gap: spacing.sm }}>
        {PLACES.map((pl) => {
          const on = placeId === pl.id;
          return (
            <Pressable key={pl.id} onPress={() => setPlaceId(pl.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[styles.place, on && styles.placeOn]}>
              <Photo source={pl.photo} style={{ width: 56, height: 56, borderRadius: radius.sm }} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">{pl.name}</Text>
                <Muted numberOfLines={1}>{pl.area} · {pl.whyPublic}</Muted>
              </View>
              {on && <Icon name="check-circle" size={20} color={colors.primary} />}
            </Pressable>
          );
        })}
      </View>

      <Text variant="label" style={styles.label}>When</Text>
      <ChipRow>{TIME_SLOTS.map((t) => <Chip key={t} label={t} selected={when === t} onPress={() => setWhen(t)} />)}</ChipRow>

      <Text variant="label" style={styles.label}>Safety</Text>
      <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, paddingHorizontal: spacing.md }}>
        <ToggleRow icon="shield" title="Safety check-in" detail="We’ll ask if you’re okay during the date." value={checkIn} onChange={setCheckIn} />
        <ToggleRow icon="share-2" title="Share with a trusted contact" detail="They see the place and time, not your chats." value={share} onChange={setShare} last={!share} />
        {share && <View style={{ paddingBottom: spacing.md }}><Field value={contact} onChangeText={setContact} placeholder="Friend’s name, e.g. Priya" maxLength={40} /></View>}
      </View>
      <Muted style={{ marginTop: spacing.md }}>Meet in public, arrange your own travel, and keep your phone charged. You can cancel anytime.</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { marginTop: spacing.xl, marginBottom: spacing.sm },
  place: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  placeOn: { borderColor: colors.primary },
});
