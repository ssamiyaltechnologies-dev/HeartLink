import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Avatar, Photo } from '../../components/Photo';
import { SectionTitle } from '../../components/Prompt';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { PLACES, placeById } from '../../data/places';
import { profileById } from '../../data/profiles';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

export function PlansScreen() {
  const nav = useNavigation();
  const { state } = useApp();
  const upcoming = state.plans.filter((p) => p.status === 'proposed' || p.status === 'confirmed');
  const past = state.plans.filter((p) => p.status === 'completed' || p.status === 'cancelled');

  return (
    <Screen scroll>
      <Header title="Plans" subtitle="Date Loop: easy, public first meetings in Hyderabad." />

      {upcoming.length === 0 ? (
        <Card style={{ backgroundColor: colors.secondarySoft, gap: spacing.sm }}>
          <Icon name="map" size={22} color={colors.secondaryDeep} />
          <Text variant="heading">Ready to meet?</Text>
          <Muted style={{ fontSize: 14 }}>When a chat is going well, suggest a plan. Both of you have to agree, and you can add safety check-ins.</Muted>
          <Button title="Suggest a plan" icon="plus" kind="dark" small style={{ alignSelf: 'flex-start', marginTop: spacing.xs }} onPress={() => nav.navigate('PlanCreate', {})} />
        </Card>
      ) : upcoming.map((plan) => {
        const p = profileById(plan.profileId); const place = placeById(plan.placeId);
        if (!p || !place) return null;
        return (
          <Card key={plan.id} onPress={() => nav.navigate('PlanDetail', { id: plan.id })} style={{ marginBottom: spacing.md, gap: spacing.sm }} accessibilityLabel={`Plan with ${p.name} at ${place.name}`}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Avatar source={p.photos[0]} size={44} />
              <View style={{ flex: 1 }}>
                <Text variant="subheading">{place.name}</Text>
                <Muted>with {p.name} · {plan.when}</Muted>
              </View>
              <Chip size="sm" label={plan.status === 'confirmed' ? 'Confirmed' : 'Waiting'} highlight={plan.status === 'proposed'} />
            </View>
            {plan.checkInReminder && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name={plan.checkedIn ? 'check-circle' : 'shield'} size={14} color={colors.secondaryDeep} />
                <Muted>{plan.checkedIn ? 'You checked in as safe' : 'Safety check-in on'}{plan.trustedContact ? ` · shared with ${plan.trustedContact}` : ''}</Muted>
              </View>
            )}
          </Card>
        );
      })}

      <SectionTitle>Good first-meet spots</SectionTitle>
      <Muted style={{ marginBottom: spacing.md }}>Public, busy places that are easy to leave if it’s not a fit.</Muted>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }} style={{ marginHorizontal: -spacing.lg }}>
        <View style={{ width: spacing.lg - spacing.md }} />
        {PLACES.map((pl) => (
          <Card key={pl.id} style={{ width: 230, padding: 0, overflow: 'hidden' }} onPress={() => nav.navigate('PlanCreate', { placeId: pl.id })} accessibilityLabel={`${pl.name}, ${pl.area}. Suggest this place.`}>
            <Photo source={pl.photo} style={{ width: '100%', height: 120 }} />
            <View style={{ padding: spacing.md, gap: 4 }}>
              <Text variant="label" color={colors.secondaryDeep}>{pl.kind}</Text>
              <Text variant="subheading" numberOfLines={1}>{pl.name}</Text>
              <Muted numberOfLines={2}>{pl.description}</Muted>
              <Muted style={{ marginTop: 4 }}>{pl.area} · {pl.bestTime}</Muted>
            </View>
          </Card>
        ))}
        <View style={{ width: spacing.xs }} />
      </ScrollView>

      <SectionTitle>Safety, built in</SectionTitle>
      <Card style={{ gap: spacing.md }}>
        {[
          ['users', 'Both of you agree', 'Plans only confirm when both people say yes.'],
          ['map-pin', 'Public places only', 'We suggest busy, staffed venues. Never someone’s home.'],
          ['shield', 'Check-ins', 'Get a nudge during your date and tap “I’m safe”.'],
          ['share-2', 'Trusted contact', 'Share where and when with a friend.'],
        ].map(([icon, t, d]) => (
          <View key={t} style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.secondarySoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon as never} size={16} color={colors.secondaryDeep} /></View>
            <View style={{ flex: 1 }}><Text variant="bodyStrong">{t}</Text><Muted>{d}</Muted></View>
          </View>
        ))}
        <Button title="Safety centre" kind="secondary" small icon="life-buoy" onPress={() => nav.navigate('Safety')} />
      </Card>

      {past.length > 0 && (
        <>
          <SectionTitle>Past plans</SectionTitle>
          {past.map((plan) => {
            const p = profileById(plan.profileId); const place = placeById(plan.placeId);
            return (
              <Card key={plan.id} onPress={() => nav.navigate('PlanDetail', { id: plan.id })} style={{ marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md }}>
                <Icon name={plan.status === 'completed' ? 'check' : 'x'} size={16} color={colors.muted} />
                <Text variant="body" style={{ flex: 1 }}>{place?.name} with {p?.name}</Text>
                <Muted>{plan.status === 'completed' ? 'Done' : 'Cancelled'}</Muted>
              </Card>
            );
          })}
        </>
      )}
    </Screen>
  );
}
