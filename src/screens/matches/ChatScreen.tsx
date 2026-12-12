import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Avatar } from '../../components/Photo';
import { EmptyState } from '../../components/States';
import { Muted, Text } from '../../components/Text';
import { VerificationBadges } from '../../components/Verification';
import { placeById } from '../../data/places';
import { profileById } from '../../data/profiles';
import { Message } from '../../data/types';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../state/AppStore';
import { colors, fonts, radius, spacing } from '../../theme';
import { SafetyActions } from './SafetyActions';

const fmtTime = (t: number) => {
  const d = new Date(t);
  const h = d.getHours(); const m = d.getMinutes().toString().padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
};
const fmtDay = (t: number) => {
  const d = new Date(t); const today = new Date();
  const y = new Date(); y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

function Bubble({ msg, showDay }: { msg: Message; showDay: boolean }) {
  const nav = useNavigation();
  const { state } = useApp();
  const mine = msg.from === 'me';
  const day = showDay ? <Muted center style={{ marginVertical: spacing.sm, fontSize: 12 }}>{fmtDay(msg.at)}</Muted> : null;
  if (msg.from === 'system') return <>{day}<Muted center style={{ marginVertical: spacing.md, paddingHorizontal: spacing.xl }}>{msg.text}</Muted></>;
  if (msg.kind === 'plan' && msg.planId) {
    const plan = state.plans.find((p) => p.id === msg.planId);
    const place = plan && placeById(plan.placeId);
    if (plan && place) {
      return (
        <>{day}
          <Pressable onPress={() => nav.navigate('PlanDetail', { id: plan.id })} style={[styles.planCard, mine ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' }]} accessibilityLabel={`Plan: ${place.name}, ${plan.when}. Status ${plan.status}.`}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="map" size={14} color={colors.secondaryDeep} />
              <Text variant="label" color={colors.secondaryDeep}>Date Loop plan</Text>
            </View>
            <Text variant="subheading" style={{ marginTop: 6 }}>{place.name}</Text>
            <Muted>{place.area} · {plan.when}</Muted>
            <Text variant="small" color={plan.status === 'confirmed' ? colors.secondaryDeep : colors.muted} style={{ marginTop: 6, fontFamily: fonts.sansSemibold }}>
              {plan.status === 'proposed' ? 'Waiting for a reply' : plan.status === 'confirmed' ? 'Confirmed by both' : plan.status === 'cancelled' ? 'Cancelled' : 'Completed'}
            </Text>
          </Pressable>
        </>
      );
    }
  }
  return (
    <>{day}
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        <Text variant="body" color={mine ? colors.white : colors.text}>{msg.text}</Text>
        <Text variant="small" color={mine ? 'rgba(255,255,255,0.75)' : colors.muted} style={{ fontSize: 11, alignSelf: 'flex-end', marginTop: 2 }}>{fmtTime(msg.at)}</Text>
      </View>
    </>
  );
}

export function ChatScreen() {
  const nav = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'Chat'>>();
  const { state, actions } = useApp();
  const [text, setText] = useState('');
  const [menu, setMenu] = useState(false);
  const list = useRef<FlatList<Message>>(null);
  const p = profileById(params.id);
  const match = state.matches.find((m) => m.profileId === params.id);

  useEffect(() => { if (match?.unread) actions.markRead(params.id); }, [match?.unread]);

  if (!p || !match) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <EmptyState icon="message-square" title="This conversation has ended" body="The match was removed. You won’t see each other again." action="Back to matches" onAction={() => nav.goBack()} />
      </SafeAreaView>
    );
  }

  const send = () => {
    const t = text.trim();
    if (!t) return;
    actions.sendMessage(p.id, t);
    setText('');
  };

  const data = [...match.messages].reverse();
  const empty = !match.messages.some((m) => m.from !== 'system');

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Back" tone="clear" onPress={() => nav.goBack()} />
        <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 }} onPress={() => nav.navigate('ProfileDetail', { id: p.id, source: 'match' })} accessibilityLabel={`View ${p.name}'s profile`}>
          <Avatar source={p.photos[0]} size={40} />
          <View>
            <Text variant="subheading">{p.name}</Text>
            <VerificationBadges v={p.verification} compact />
          </View>
        </Pressable>
        <IconButton icon="map" label="Suggest a plan" tone="clear" onPress={() => nav.navigate('PlanCreate', { profileId: p.id })} />
        <IconButton icon="more-vertical" label="Report, block or unmatch" tone="clear" onPress={() => setMenu(true)} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={list}
          inverted
          data={data}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: spacing.lg, gap: 6 }}
          renderItem={({ item, index }) => {
            const older = data[index + 1];
            return <Bubble msg={item} showDay={!older || new Date(older.at).toDateString() !== new Date(item.at).toDateString()} />;
          }}
          ListHeaderComponent={empty ? (
            <View style={styles.starter}>
              <Text variant="label">Start with something real</Text>
              {p.prompts.slice(0, 2).map((pr) => (
                <Pressable key={pr.question} style={styles.starterItem} onPress={() => setText(`About “${pr.question.replace('…', '')}” — `)}>
                  <Text variant="small" color={colors.text}>Ask about: {pr.question}</Text>
                </Pressable>
              ))}
            </View>
          ) : undefined}
        />
        <Muted center style={{ fontSize: 11, paddingHorizontal: spacing.lg }}>Keep chats on Chemistry until you trust someone. Never send money.</Muted>
        <View style={styles.composer}>
          <TextInput value={text} onChangeText={setText} placeholder={`Message ${p.name}`} placeholderTextColor={colors.muted} style={styles.input} multiline maxLength={1000} accessibilityLabel="Message" selectionColor={colors.primary} />
          <IconButton icon="send" label="Send message" tone={text.trim() ? 'primary' : 'light'} onPress={send} />
        </View>
      </KeyboardAvoidingView>
      <SafetyActions profile={p} visible={menu} onClose={() => setMenu(false)} isMatch onDone={() => nav.goBack()} onViewProfile={() => nav.navigate('ProfileDetail', { id: p.id, source: 'match' })} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.card, borderBottomLeftRadius: 6 },
  planCard: { width: '78%', backgroundColor: colors.secondarySoft, borderRadius: radius.lg, padding: spacing.md },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.md },
  input: { flex: 1, minHeight: 46, maxHeight: 120, backgroundColor: colors.card, borderRadius: 23, paddingHorizontal: spacing.md, paddingVertical: 12, fontFamily: fonts.sans, fontSize: 15, color: colors.text, borderWidth: 1, borderColor: colors.border },
  starter: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs, marginBottom: spacing.md },
  starterItem: { paddingVertical: 10, paddingHorizontal: spacing.sm, backgroundColor: colors.background, borderRadius: radius.sm },
});
