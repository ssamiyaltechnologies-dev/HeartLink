import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';
import { Wordmark } from '../../components/Brand';
import { IconButton } from '../../components/Button';
import { ProfileView } from '../../components/ProfileView';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/States';
import { Muted, Text } from '../../components/Text';
import { profileById } from '../../data/profiles';
import { explainChemistry } from '../../lib/chemistryEngine';
import { pickDailyFive, todayKey, useApp } from '../../state/AppStore';
import { colors, shadow, spacing } from '../../theme';
import { LikeSheet } from './LikeSheet';
import { MatchModal } from './MatchModal';

function untilMidnight() {
  const now = new Date();
  const m = new Date(now); m.setHours(24, 0, 0, 0);
  const mins = Math.round((m.getTime() - now.getTime()) / 60000);
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export function DiscoverScreen() {
  const nav = useNavigation();
  const { state, me, actions } = useApp();
  const [likeOpen, setLikeOpen] = useState(false);
  const [matched, setMatched] = useState<string>();
  const scrollRef = useRef<any>(null);
  const fade = useRef(new Animated.Value(1)).current;

  // Build today's five once per day (and whenever preferences change the pool to empty).
  useEffect(() => {
    if (state.daily.dateKey !== todayKey()) {
      actions.setDaily({ dateKey: todayKey(), ids: pickDailyFive(state), liked: [], passed: [] });
    }
  }, [state.daily.dateKey]);

  const { ids, liked, passed } = state.daily;
  const remaining = ids.filter((id) => !liked.includes(id) && !passed.includes(id) && !state.blocked.includes(id));
  const currentId = remaining[0];
  const current = currentId ? profileById(currentId) : undefined;
  const chemistry = useMemo(() => (current ? explainChemistry(me, current) : undefined), [current, me]);
  const doneCount = ids.length - remaining.length;

  const advance = (fn: () => void) => {
    Animated.timing(fade, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => {
      fn();
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });
  };

  const onLike = (note?: string) => {
    if (!current) return;
    setLikeOpen(false);
    const id = current.id;
    advance(() => {
      const mutual = actions.likeProfile(id, note);
      if (mutual) setMatched(id);
    });
  };

  const rebuild = () => actions.setDaily({ dateKey: todayKey(), ids: pickDailyFive({ ...state, daily: { ...state.daily, ids: [] } }), liked: [], passed: [] });

  const header = (
    <View style={styles.header}>
      <Wordmark />
      <IconButton icon="sliders" label="Discover filters" onPress={() => nav.navigate('Preferences')} />
    </View>
  );

  if (state.settings.paused) {
    return (
      <Screen>
        {header}
        <EmptyState icon="pause-circle" title="Your profile is paused" body="You’re hidden from Discover and won’t get new introductions. Your matches and chats are still here." action="Resume my profile" onAction={() => actions.setSettings({ paused: false })} />
      </Screen>
    );
  }

  if (!ids.length) {
    return (
      <Screen>
        {header}
        <EmptyState icon="search" title="No introductions right now" body="No one matches your current filters. Try widening your age range, distance or intentions." action="Adjust filters" onAction={() => nav.navigate('Preferences')} secondary="Try again" onSecondary={rebuild} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: spacing.lg }}>{header}</View>
      <View style={styles.dailyRow}>
        <View>
          <Text variant="heading">Today’s five</Text>
          <Muted>{remaining.length ? `${remaining.length} of ${ids.length} left` : `Next five in ${untilMidnight()}`}</Muted>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`${doneCount} of ${ids.length} viewed`}>
          {ids.map((id, i) => <View key={id} style={[styles.pip, i < doneCount && { backgroundColor: liked.includes(id) ? colors.primary : colors.secondary }, id === currentId && styles.pipCurrent]} />)}
        </View>
      </View>

      {!current ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg }}>
          <EmptyState
            icon="sunrise"
            title="That’s everyone for today"
            body={`You liked ${liked.length} of today’s five. Fewer, better introductions — a fresh five arrives at midnight.`}
            action="See your matches"
            onAction={() => nav.navigate('Tabs', { screen: 'Matches' } as never)}
            secondary="Demo: refresh today’s five"
            onSecondary={rebuild}
          />
        </ScrollView>
      ) : (
        <>
          <Animated.ScrollView ref={scrollRef as never} style={{ opacity: fade }} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
            <ProfileView profile={current} chemistry={chemistry} />
            <View style={{ alignItems: 'center', marginTop: spacing.lg }}>
              <IconButton icon="flag" tone="clear" iconColor={colors.muted} label={`Report or block ${current.name}`} onPress={() => nav.navigate('ProfileDetail', { id: current.id, source: 'discover' })} />
              <Muted>Report or block</Muted>
            </View>
          </Animated.ScrollView>
          <View style={styles.actions} pointerEvents="box-none">
            <IconButton icon="x" size={60} label={`Pass on ${current.name}`} onPress={() => advance(() => actions.passProfile(current.id))} />
            <IconButton icon="heart" size={68} tone="primary" label={`Like ${current.name}`} onPress={() => setLikeOpen(true)} />
          </View>
          <LikeSheet name={current.name} visible={likeOpen} onClose={() => setLikeOpen(false)} onSend={onLike} />
        </>
      )}

      <MatchModal
        me={me}
        them={matched ? profileById(matched) : undefined}
        onClose={() => setMatched(undefined)}
        onMessage={() => { const id = matched!; setMatched(undefined); nav.navigate('Chat', { id }); }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm },
  dailyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  pip: { width: 18, height: 6, borderRadius: 3, backgroundColor: colors.border },
  pipCurrent: { backgroundColor: colors.text },
  actions: { position: 'absolute', bottom: spacing.lg, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.xl, ...shadow(2) },
});
