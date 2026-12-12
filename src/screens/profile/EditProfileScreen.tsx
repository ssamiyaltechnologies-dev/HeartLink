import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Chip, ChipRow } from '../../components/Chip';
import { Field } from '../../components/Field';
import { Header } from '../../components/Header';
import { SectionTitle } from '../../components/Prompt';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { COMMUNICATION, HYDERABAD_AREAS, INTENTIONS, INTEREST_GROUPS } from '../../data/options';
import { Profile } from '../../data/types';
import { useApp } from '../../state/AppStore';
import { colors, spacing } from '../../theme';
import { PhotoGrid, PromptEditor } from '../onboarding/OnboardingScreen';

export function EditProfileScreen() {
  const nav = useNavigation();
  const { me, actions } = useApp();
  const [draft, setDraft] = useState<Profile>(me);
  const [error, setError] = useState<string>();
  const set = (patch: Partial<Profile>) => { setDraft({ ...draft, ...patch }); setError(undefined); };

  const save = () => {
    if (draft.photos.length < 2) return setError('Keep at least 2 photos.');
    if (draft.interests.length < 3) return setError('Pick at least 3 interests.');
    if (draft.intro.trim().length < 30) return setError('Your intro needs at least 30 characters.');
    if (!draft.prompts.length || draft.prompts.some((p) => p.answer.trim().length < 3)) return setError('Answer at least one prompt, and fill in any you’ve added.');
    actions.updateMe(draft);
    nav.goBack();
  };

  return (
    <Screen scroll keyboard footer={<View style={{ gap: 6 }}>{error && <Text variant="small" color={colors.danger}>{error}</Text>}<Button title="Save changes" onPress={save} /></View>}>
      <Header back title="Edit profile" />

      <SectionTitle>Photos</SectionTitle>
      <PhotoGrid photos={draft.photos} onChange={(photos) => set({ photos })} />
      <Muted style={{ marginTop: spacing.xs }}>Tap the star to set your main photo.</Muted>

      <SectionTitle>About you</SectionTitle>
      <View style={{ gap: spacing.md }}>
        <Field label="Intro" value={draft.intro} onChangeText={(intro) => set({ intro })} multiline maxLength={300} hint={`${draft.intro.length}/300`} />
        <Field label="Work" value={draft.job} onChangeText={(job) => set({ job })} maxLength={60} />
        <Field label="Education" value={draft.education ?? ''} onChangeText={(education) => set({ education })} maxLength={60} />
        <Field label="Hometown" value={draft.hometown} onChangeText={(hometown) => set({ hometown })} maxLength={40} />
        <Field label="Pronouns" value={draft.pronouns ?? ''} onChangeText={(pronouns) => set({ pronouns })} maxLength={20} />
      </View>

      <SectionTitle>Prompts</SectionTitle>
      <PromptEditor prompts={draft.prompts} onChange={(prompts) => set({ prompts })} />

      <SectionTitle>Looking for</SectionTitle>
      <ChipRow>{INTENTIONS.map((i) => <Chip key={i.key} label={i.label} selected={draft.intention === i.key} onPress={() => set({ intention: i.key })} />)}</ChipRow>

      <SectionTitle>How you like to talk</SectionTitle>
      <ChipRow>{COMMUNICATION.map((c) => <Chip key={c.key} label={c.label} selected={draft.communication === c.key} onPress={() => set({ communication: c.key })} />)}</ChipRow>

      <SectionTitle>Neighbourhood</SectionTitle>
      <ChipRow>{HYDERABAD_AREAS.map((a) => <Chip key={a} label={a} selected={draft.area === a} onPress={() => set({ area: a })} />)}</ChipRow>

      <SectionTitle>{`Interests (${draft.interests.length}/10)`}</SectionTitle>
      <View style={{ gap: spacing.md }}>
        {INTEREST_GROUPS.map((g) => (
          <View key={g.title} style={{ gap: spacing.xs }}>
            <Text variant="label">{g.title}</Text>
            <ChipRow>
              {g.items.map((it) => {
                const on = draft.interests.includes(it);
                return <Chip key={it} label={it} selected={on} onPress={() => set({ interests: on ? draft.interests.filter((x) => x !== it) : draft.interests.length >= 10 ? draft.interests : [...draft.interests, it] })} />;
              })}
            </ChipRow>
          </View>
        ))}
      </View>
    </Screen>
  );
}
