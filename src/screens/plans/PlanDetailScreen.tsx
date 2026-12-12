import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Linking, Share, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Avatar, Photo } from '../../components/Photo';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/States';
import { Muted, Text } from '../../components/Text';
import { placeById } from '../../data/places';
import { profileById } from '../../data/profiles';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

export function PlanDetailScreen() {
  const nav = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'PlanDetail'>>();
  const { state, actions } = useApp();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const plan = state.plans.find((p) => p.id === params.id);
  const p = plan && profileById(plan.profileId);
  const place = plan && placeById(plan.placeId);
  if (!plan || !p || !place) return <Screen><EmptyState icon="map" title="Plan not found" body="This plan may have been removed." action="Go back" onAction={() => nav.goBack()} /></Screen>;
  const active = plan.status === 'proposed' || plan.status === 'confirmed';

  const shareDetails = () => Share.share({ message: `I'm meeting ${p.name} (from Chemistry) at ${place.name}, ${place.area} — ${plan.when}. I'll check in after.` }).catch(() => {});

  return (
    <Screen scroll>
      <Header back title="Your plan" />
      <Photo source={place.photo} style={{ width: '100%', height: 180, borderRadius: radius.xl }} />
      <Text variant="title" style={{ marginTop: spacing.lg }}>{place.name}</Text>
      <Muted style={{ fontSize: 15 }}>{place.area} · {plan.when}</Muted>
      <Text variant="body" style={{ marginTop: spacing.sm }}>{place.description}</Text>

      <Card style={{ marginTop: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md }} onPress={() => nav.navigate('Chat', { id: p.id })}>
        <Avatar source={p.photos[0]} size={48} />
        <View style={{ flex: 1 }}>
          <Text variant="subheading">With {p.name}</Text>
          <Muted>{plan.status === 'proposed' ? 'Waiting for their reply' : plan.status === 'confirmed' ? 'Confirmed by both of you' : plan.status === 'completed' ? 'Completed' : 'Cancelled'}</Muted>
        </View>
        <Icon name="message-circle" size={20} />
      </Card>

      {active && (
        <Card style={{ marginTop: spacing.md, gap: spacing.md, backgroundColor: colors.secondarySoft }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Icon name="shield" size={18} color={colors.secondaryDeep} />
            <Text variant="subheading">Safety check-in</Text>
          </View>
          {plan.checkedIn ? (
            <Text variant="body">You checked in as safe. Enjoy your time.</Text>
          ) : (
            <Muted style={{ fontSize: 14 }}>{plan.checkInReminder ? 'We’ll remind you during the date. You can also check in now.' : 'Reminders are off for this plan.'}</Muted>
          )}
          {!plan.checkedIn && <Button title="I’m safe" icon="check" kind="dark" small onPress={() => actions.updatePlan(plan.id, { checkedIn: true })} />}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button title={plan.trustedContact ? `Share with ${plan.trustedContact}` : 'Share details'} kind="secondary" small icon="share-2" style={{ flex: 1 }} onPress={shareDetails} />
            <Button title="Call 112" kind="danger" small icon="phone" onPress={() => Linking.openURL('tel:112').catch(() => {})} />
          </View>
        </Card>
      )}

      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        {plan.status === 'confirmed' && <Button title="Mark as done" kind="secondary" onPress={() => actions.updatePlan(plan.id, { status: 'completed' })} />}
        {active && !confirmCancel && <Button title="Cancel plan" kind="ghost" onPress={() => setConfirmCancel(true)} />}
        {confirmCancel && (
          <Card style={{ gap: spacing.sm }}>
            <Text variant="body">Cancel this plan? We’ll let {p.name} know.</Text>
            <Button title="Yes, cancel" kind="danger" small onPress={() => { actions.updatePlan(plan.id, { status: 'cancelled' }); setConfirmCancel(false); }} />
            <Button title="Keep plan" kind="ghost" small onPress={() => setConfirmCancel(false)} />
          </Card>
        )}
      </View>
    </Screen>
  );
}
