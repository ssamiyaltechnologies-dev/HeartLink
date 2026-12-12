import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Chip, ChipRow } from '../../components/Chip';
import { Header } from '../../components/Header';
import { SectionTitle } from '../../components/Prompt';
import { Stepper } from '../../components/Rows';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { INTENTIONS } from '../../data/options';
import { Gender, Preferences } from '../../data/types';
import { pickDailyFive, todayKey, useApp } from '../../state/AppStore';
import { colors, radius, spacing } from '../../theme';

export function PreferencesScreen() {
  const nav = useNavigation();
  const { state, actions } = useApp();
  const [p, setP] = useState<Preferences>(state.preferences);
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const apply = () => {
    actions.setPreferences(p);
    // Rebuild only the not-yet-seen part of today's five so choices already made stay.
    const next = { ...state, preferences: p };
    const keep = state.daily.ids.filter((id) => state.daily.liked.includes(id) || state.daily.passed.includes(id));
    const fresh = pickDailyFive(next).filter((id) => !keep.includes(id)).slice(0, Math.max(0, 5 - keep.length));
    actions.setDaily({ ...state.daily, dateKey: todayKey(), ids: [...keep, ...fresh] });
    nav.goBack();
  };

  return (
    <Screen scroll footer={<Button title="Show results" onPress={apply} disabled={!p.interestedIn.length} />}>
      <Header back title="Discover preferences" />
      <Muted>These shape who appears in your Daily 5.</Muted>

      <SectionTitle>Interested in</SectionTitle>
      <ChipRow>
        {(['Woman', 'Man', 'Non-binary'] as Gender[]).map((g) => <Chip key={g} label={g === 'Woman' ? 'Women' : g === 'Man' ? 'Men' : 'Non-binary people'} selected={p.interestedIn.includes(g)} onPress={() => setP({ ...p, interestedIn: toggle(p.interestedIn, g) })} />)}
      </ChipRow>

      <SectionTitle>Age and distance</SectionTitle>
      <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, paddingHorizontal: spacing.md }}>
        <Stepper label="Youngest" value={p.ageMin} min={18} max={p.ageMax} onChange={(ageMin) => setP({ ...p, ageMin })} />
        <Stepper label="Oldest" value={p.ageMax} min={p.ageMin} max={60} onChange={(ageMax) => setP({ ...p, ageMax })} />
        <Stepper label="Within" value={p.maxDistanceKm} min={2} max={50} suffix=" km" onChange={(maxDistanceKm) => setP({ ...p, maxDistanceKm })} />
      </View>
      <Muted style={{ marginTop: spacing.xs }}>Distances are approximate and rounded for everyone’s privacy.</Muted>

      <SectionTitle>Looking for</SectionTitle>
      <Text variant="small" style={{ marginBottom: spacing.sm }}>Leave all unselected to see every intention.</Text>
      <ChipRow>{INTENTIONS.map((i) => <Chip key={i.key} label={i.label} selected={p.intentions.includes(i.key)} onPress={() => setP({ ...p, intentions: toggle(p.intentions, i.key) })} />)}</ChipRow>
    </Screen>
  );
}
