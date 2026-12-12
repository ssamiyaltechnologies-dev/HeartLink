import * as ImagePicker from 'expo-image-picker';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, IconButton } from '../../components/Button';
import { Chip, ChipRow } from '../../components/Chip';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { Photo } from '../../components/Photo';
import { ProfileView } from '../../components/ProfileView';
import { ProgressBar, ToggleRow } from '../../components/Rows';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { Muted, Text } from '../../components/Text';
import { COMMUNICATION, HYDERABAD_AREAS, INTENTIONS, INTEREST_GROUPS, LANGUAGES, PERSONALITY_QUESTIONS, PROMPT_QUESTIONS } from '../../data/options';
import { photoSet } from '../../data/photos';
import { Gender, Lifestyle, PhotoSource, Prompt } from '../../data/types';
import { useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

const GENDERS: Gender[] = ['Woman', 'Man', 'Non-binary'];

export function ageFromDob(d: number, m: number, y: number) {
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1;
  return age;
}

function validDate(d: number, m: number, y: number) {
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export async function pickPhotos(limit: number): Promise<string[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return [];
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: limit, quality: 0.8 });
  if (res.canceled) return [];
  return res.assets.map((a) => a.uri);
}

export function PhotoGrid({ photos, onChange }: { photos: PhotoSource[]; onChange: (p: PhotoSource[]) => void }) {
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    try {
      const uris = await pickPhotos(6 - photos.length);
      if (uris.length) onChange([...photos, ...uris].slice(0, 6));
    } finally { setBusy(false); }
  };
  return (
    <View style={styles.grid}>
      {Array.from({ length: 6 }).map((_, i) => {
        const p = photos[i];
        return (
          <View key={i} style={styles.slot}>
            {p !== undefined ? (
              <>
                <Photo source={p} style={StyleSheet.absoluteFill as never} label={`Your photo ${i + 1}`} />
                {i === 0 && <View style={styles.mainTag}><Text variant="small" color={colors.white} style={{ fontSize: 11 }}>Main</Text></View>}
                <Pressable accessibilityLabel={`Remove photo ${i + 1}`} onPress={() => onChange(photos.filter((_, j) => j !== i))} style={styles.remove} hitSlop={6}>
                  <Icon name="x" size={14} color={colors.text} />
                </Pressable>
                {i > 0 && (
                  <Pressable accessibilityLabel="Make main photo" onPress={() => onChange([p, ...photos.filter((_, j) => j !== i)])} style={styles.star} hitSlop={6}>
                    <Icon name="star" size={13} color={colors.text} />
                  </Pressable>
                )}
              </>
            ) : (
              <Pressable onPress={add} disabled={busy} accessibilityLabel="Add photo" style={styles.add}>
                <Icon name="plus" size={22} color={colors.muted} />
              </Pressable>
            )}
          </View>
        );
      })}
    </View>
  );
}

export function PromptEditor({ prompts, onChange }: { prompts: Prompt[]; onChange: (p: Prompt[]) => void }) {
  const [picking, setPicking] = useState(false);
  const used = new Set(prompts.map((p) => p.question));
  return (
    <View style={{ gap: spacing.md }}>
      {prompts.map((p, i) => (
        <View key={p.question} style={styles.promptBox}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text variant="label" style={{ flex: 1 }}>{p.question}</Text>
            <Pressable accessibilityLabel="Remove prompt" onPress={() => onChange(prompts.filter((_, j) => j !== i))} hitSlop={8}><Icon name="trash-2" size={16} color={colors.muted} /></Pressable>
          </View>
          <Field value={p.answer} onChangeText={(t) => onChange(prompts.map((x, j) => (j === i ? { ...x, answer: t } : x)))} placeholder="Your answer" multiline maxLength={150} hint={`${p.answer.length}/150`} />
        </View>
      ))}
      {prompts.length < 3 && <Button title={prompts.length ? 'Add another prompt' : 'Choose a prompt'} kind="secondary" icon="plus" onPress={() => setPicking(true)} />}
      <Sheet visible={picking} onClose={() => setPicking(false)} title="Choose a prompt">
        {PROMPT_QUESTIONS.filter((q) => !used.has(q)).map((q) => (
          <Pressable key={q} onPress={() => { onChange([...prompts, { question: q, answer: '' }]); setPicking(false); }} style={({ pressed }) => [styles.promptOption, pressed && { backgroundColor: colors.background }]}>
            <Text variant="body">{q}</Text>
          </Pressable>
        ))}
      </Sheet>
    </View>
  );
}

function Option({ title, detail, selected, onPress }: { title: string; detail?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }} style={[styles.option, selected && styles.optionOn]}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{title}</Text>
        {detail && <Muted>{detail}</Muted>}
      </View>
      <View style={[styles.radio, selected && { borderColor: colors.primary }]}>{selected && <View style={styles.radioDot} />}</View>
    </Pressable>
  );
}

export function OnboardingScreen() {
  const { me, state, actions } = useApp();
  const [step, setStep] = useState(0);
  const [dob, setDob] = useState({ d: '', m: '', y: '' });
  const [dobError, setDobError] = useState<string>();
  const [pIndex, setPIndex] = useState(0);
  const update = actions.updateMe;
  const prefs = state.preferences;

  const steps = useMemo(() => [
    {
      key: 'name', title: 'What’s your first name?', subtitle: 'Only your first name is shown on your profile.',
      valid: me.name.trim().length >= 2,
      body: <Field label="First name" value={me.name} onChangeText={(t) => update({ name: t.replace(/[^\p{L} '-]/gu, '') })} placeholder="Your first name" autoFocus maxLength={30} autoCapitalize="words" />,
    },
    {
      key: 'dob', title: 'When’s your birthday?', subtitle: 'People see your age, never your birth date.',
      valid: dob.d.length > 0 && dob.m.length > 0 && dob.y.length === 4,
      onNext: () => {
        const d = +dob.d, m = +dob.m, y = +dob.y;
        if (!validDate(d, m, y)) { setDobError('That date doesn’t look right.'); return false; }
        const age = ageFromDob(d, m, y);
        if (age < 18) { setDobError('You must be 18 or older to use Chemistry.'); return false; }
        if (age > 100) { setDobError('Please check the year.'); return false; }
        setDobError(undefined); update({ age }); return true;
      },
      body: (
        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <View style={{ flex: 1 }}><Field label="Day" value={dob.d} onChangeText={(t) => setDob({ ...dob, d: t.replace(/\D/g, '').slice(0, 2) })} placeholder="DD" keyboardType="number-pad" /></View>
            <View style={{ flex: 1 }}><Field label="Month" value={dob.m} onChangeText={(t) => setDob({ ...dob, m: t.replace(/\D/g, '').slice(0, 2) })} placeholder="MM" keyboardType="number-pad" /></View>
            <View style={{ flex: 1.4 }}><Field label="Year" value={dob.y} onChangeText={(t) => setDob({ ...dob, y: t.replace(/\D/g, '').slice(0, 4) })} placeholder="YYYY" keyboardType="number-pad" /></View>
          </View>
          {dobError && <Text variant="small" color={colors.danger}>{dobError}</Text>}
        </View>
      ),
    },
    {
      key: 'gender', title: 'How do you identify?', subtitle: 'You can change how this shows later.',
      valid: !!me.gender,
      body: (
        <View style={{ gap: spacing.sm }}>
          {GENDERS.map((g) => <Option key={g} title={g} selected={me.gender === g} onPress={() => update({ gender: g })} />)}
          <Field label="Pronouns (optional)" value={me.pronouns ?? ''} onChangeText={(t) => update({ pronouns: t })} placeholder="e.g. she/her" maxLength={20} />
        </View>
      ),
    },
    {
      key: 'interestedIn', title: 'Who would you like to meet?', subtitle: 'Choose everyone you’re open to.',
      valid: prefs.interestedIn.length > 0,
      body: (
        <View style={{ gap: spacing.sm }}>
          {GENDERS.map((g) => {
            const on = prefs.interestedIn.includes(g);
            return <Option key={g} title={g === 'Woman' ? 'Women' : g === 'Man' ? 'Men' : 'Non-binary people'} selected={on} onPress={() => actions.setPreferences({ interestedIn: on ? prefs.interestedIn.filter((x) => x !== g) : [...prefs.interestedIn, g] })} />;
          })}
        </View>
      ),
    },
    {
      key: 'area', title: 'Where in Hyderabad?', subtitle: 'We show your neighbourhood and a rounded distance. Never your exact location.',
      valid: !!me.area,
      body: (
        <View style={{ gap: spacing.md }}>
          <ChipRow>{HYDERABAD_AREAS.map((a) => <Chip key={a} label={a} selected={me.area === a} onPress={() => update({ area: a })} />)}</ChipRow>
          <ToggleRow icon="navigation" title="Show approximate distance" detail="Others see “about 5 km away”, rounded. You can turn this off anytime." value={state.settings.shareApproxLocation} onChange={(v) => actions.setSettings({ shareApproxLocation: v })} last />
        </View>
      ),
    },
    {
      key: 'intention', title: 'What are you looking for?', subtitle: 'Be honest. It helps us introduce the right people.',
      valid: !!me.intention,
      body: <View style={{ gap: spacing.sm }}>{INTENTIONS.map((i) => <Option key={i.key} title={i.label} detail={i.description} selected={me.intention === i.key} onPress={() => update({ intention: i.key })} />)}</View>,
    },
    {
      key: 'interests', title: 'What are you into?', subtitle: `Pick 3 to 10. Shared interests power your introductions. ${me.interests.length}/10 selected`,
      valid: me.interests.length >= 3,
      body: (
        <View style={{ gap: spacing.lg }}>
          {INTEREST_GROUPS.map((g) => (
            <View key={g.title} style={{ gap: spacing.sm }}>
              <Text variant="label">{g.title}</Text>
              <ChipRow>
                {g.items.map((it) => {
                  const on = me.interests.includes(it);
                  return <Chip key={it} label={it} selected={on} onPress={() => update({ interests: on ? me.interests.filter((x) => x !== it) : me.interests.length >= 10 ? me.interests : [...me.interests, it] })} />;
                })}
              </ChipRow>
            </View>
          ))}
        </View>
      ),
    },
    {
      key: 'personality', title: 'A little about how you are', subtitle: `Question ${pIndex + 1} of ${PERSONALITY_QUESTIONS.length}. These help explain why you might click.`,
      valid: PERSONALITY_QUESTIONS.every((q) => me.personality[q.key]),
      onNext: () => {
        if (pIndex < PERSONALITY_QUESTIONS.length - 1) { setPIndex(pIndex + 1); return false; }
        return true;
      },
      nextEnabled: !!me.personality[PERSONALITY_QUESTIONS[pIndex].key],
      body: (() => {
        const q = PERSONALITY_QUESTIONS[pIndex];
        return (
          <View style={{ gap: spacing.sm }}>
            <Text variant="heading" style={{ marginBottom: spacing.xs }}>{q.question}</Text>
            {q.options.map((o) => <Option key={o} title={o} selected={me.personality[q.key] === o} onPress={() => update({ personality: { ...me.personality, [q.key]: o } })} />)}
          </View>
        );
      })(),
    },
    {
      key: 'lifestyle', title: 'Everyday rhythm', subtitle: 'Shown on your profile as simple tags.',
      valid: true,
      body: (
        <View style={{ gap: spacing.lg }}>
          {([
            ['diet', 'Food', ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan']],
            ['drinking', 'Drinking', ['Never', 'Socially', 'Regularly']],
            ['smoking', 'Smoking', ['No', 'Sometimes', 'Yes']],
            ['workout', 'Working out', ['Rarely', 'Sometimes', 'Often']],
          ] as [keyof Lifestyle, string, string[]][]).map(([k, label, opts]) => (
            <View key={k} style={{ gap: spacing.sm }}>
              <Text variant="label">{label}</Text>
              <ChipRow>{opts.map((o) => <Chip key={o} label={o} selected={me.lifestyle[k] === o} onPress={() => update({ lifestyle: { ...me.lifestyle, [k]: o } as Lifestyle })} />)}</ChipRow>
            </View>
          ))}
          <View style={{ gap: spacing.sm }}>
            <Text variant="label">How you like to talk</Text>
            {COMMUNICATION.map((c) => <Option key={c.key} title={c.label} detail={c.description} selected={me.communication === c.key} onPress={() => update({ communication: c.key })} />)}
          </View>
          <View style={{ gap: spacing.sm }}>
            <Text variant="label">Languages</Text>
            <ChipRow>{LANGUAGES.map((l) => { const on = me.languages.includes(l); return <Chip key={l} label={l} selected={on} onPress={() => update({ languages: on ? me.languages.filter((x) => x !== l) : [...me.languages, l] })} />; })}</ChipRow>
          </View>
        </View>
      ),
    },
    {
      key: 'photos', title: 'Add your photos', subtitle: 'Add at least 2. Clear, recent photos of you work best. Tap the star to make one your main photo.',
      valid: me.photos.length >= 2,
      body: (
        <View style={{ gap: spacing.md }}>
          <PhotoGrid photos={me.photos} onChange={(photos) => update({ photos })} />
          <Button title="Use sample photos for this demo" kind="ghost" small icon="image" onPress={() => update({ photos: photoSet(10, 17, 24) })} />
        </View>
      ),
    },
    {
      key: 'prompts', title: 'Give them something to talk about', subtitle: 'Answer 1 to 3 prompts. These are the best conversation starters.',
      valid: me.prompts.length >= 1 && me.prompts.every((p) => p.answer.trim().length >= 3),
      body: <PromptEditor prompts={me.prompts} onChange={(prompts) => update({ prompts })} />,
    },
    {
      key: 'about', title: 'Introduce yourself', subtitle: 'A few lines in your own voice.',
      valid: me.intro.trim().length >= 30,
      body: (
        <View style={{ gap: spacing.md }}>
          <Field label="About me" value={me.intro} onChangeText={(t) => update({ intro: t })} multiline maxLength={300} placeholder="What makes you, you? What are you hoping to find?" hint={me.intro.trim().length < 30 ? `${30 - me.intro.trim().length} more characters needed` : `${me.intro.length}/300`} />
          <Field label="Work (optional)" value={me.job} onChangeText={(t) => update({ job: t })} placeholder="e.g. Product designer" maxLength={60} />
          <Field label="Hometown (optional)" value={me.hometown} onChangeText={(t) => update({ hometown: t })} placeholder="e.g. Warangal" maxLength={40} />
        </View>
      ),
    },
    {
      key: 'preview', title: 'This is how others see you', subtitle: 'You can edit everything later from your profile.',
      valid: true,
      body: <ProfileView profile={{ ...me, distanceKm: 0 }} isSelf />,
    },
  ], [me, dob, dobError, pIndex, prefs, state.settings.shareApproxLocation]);

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const canNext = current.nextEnabled ?? current.valid;

  const next = () => {
    if (current.onNext && !current.onNext()) return;
    if (isLast) { actions.completeOnboarding(); return; }
    setStep(step + 1);
  };
  const back = () => {
    if (current.key === 'personality' && pIndex > 0) { setPIndex(pIndex - 1); return; }
    if (step === 0) { actions.signOut(); return; }
    setStep(step - 1);
  };

  return (
    <Screen keyboard padded={false} footer={<Button title={isLast ? 'Publish my profile' : 'Continue'} onPress={next} disabled={!canNext} icon={isLast ? 'check' : undefined} />}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <IconButton icon="arrow-left" label={step === 0 ? 'Back to welcome' : 'Previous step'} onPress={back} />
          <View style={{ flex: 1 }}><ProgressBar progress={(step + 1) / steps.length} /></View>
          <Muted>{step + 1}/{steps.length}</Muted>
        </View>
      </View>
      <ScrollView key={current.key} contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl, gap: spacing.lg }} keyboardShouldPersistTaps="handled">
        <View>
          <Text variant="title" accessibilityRole="header">{current.title}</Text>
          {current.subtitle && <Muted style={{ fontSize: 15, marginTop: 6, lineHeight: 21 }}>{current.subtitle}</Muted>}
        </View>
        {current.body}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: { width: '31.5%', aspectRatio: 0.78, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed' },
  add: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  remove: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  star: { position: 'absolute', bottom: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  mainTag: { position: 'absolute', bottom: 6, left: 6, backgroundColor: colors.text, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, minHeight: 56 },
  optionOn: { borderColor: colors.primary, backgroundColor: '#FFF8F6' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  promptBox: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  promptOption: { paddingVertical: 14, paddingHorizontal: spacing.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
