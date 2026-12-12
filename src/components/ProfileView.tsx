import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, View } from 'react-native';
import { COMMUNICATION, intentionLabel } from '../data/options';
import { Profile } from '../data/types';
import { ChemistryResult } from '../lib/chemistryEngine';
import { colors, radius, spacing } from '../theme';
import { Card } from './Card';
import { ChemistryReasons } from './ChemistryReasons';
import { Chip, ChipRow } from './Chip';
import { Icon, IconName } from './Icon';
import { Photo } from './Photo';
import { PromptCard, SectionTitle } from './Prompt';
import { Muted, Text } from './Text';
import { VerificationBadges } from './Verification';

const W = Dimensions.get('window').width;

export function PhotoGallery({ profile, height, rounded = true }: { profile: Profile; height: number; rounded?: boolean }) {
  const [index, setIndex] = useState(0);
  const width = W - spacing.lg * 2;
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  return (
    <View style={{ height, borderRadius: rounded ? radius.xl : 0, overflow: 'hidden', backgroundColor: colors.secondarySoft }}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} accessibilityLabel={`${profile.name}'s photos`}>
        {profile.photos.map((p, i) => <Photo key={i} source={p} style={{ width, height }} label={`Photo ${i + 1} of ${profile.photos.length}`} />)}
      </ScrollView>
      {profile.photos.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {profile.photos.map((_, i) => <View key={i} style={[styles.dot, i === index && styles.dotActive]} />)}
        </View>
      )}
      <LinearGradient colors={['transparent', 'rgba(30,24,20,0.72)']} style={styles.fade} pointerEvents="none" />
      <View style={styles.nameBlock} pointerEvents="none">
        <Text variant="display" color={colors.white} style={{ fontSize: 34, lineHeight: 40 }}>{profile.name}, {profile.age}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2, marginBottom: spacing.sm }}>
          <Icon name="map-pin" size={13} color="rgba(255,255,255,0.9)" />
          <Text variant="small" color="rgba(255,255,255,0.92)">{profile.area} · about {profile.distanceKm} km away</Text>
        </View>
        <VerificationBadges v={profile.verification} dark />
      </View>
    </View>
  );
}

function Fact({ icon, text }: { icon: IconName; text?: string }) {
  if (!text) return null;
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={15} color={colors.muted} />
      <Text variant="body" style={{ fontSize: 14, flexShrink: 1 }}>{text}</Text>
    </View>
  );
}

export function ProfileView({ profile, chemistry, isSelf, headerSpacer }: { profile: Profile; chemistry?: ChemistryResult; isSelf?: boolean; headerSpacer?: number }) {
  const shared = new Set(chemistry?.sharedInterests ?? []);
  const [first, ...restPrompts] = profile.prompts;
  const extraPhotos = profile.photos.slice(1);
  const comm = COMMUNICATION.find((c) => c.key === profile.communication);
  return (
    <View style={{ gap: spacing.md, paddingTop: headerSpacer }}>
      <PhotoGallery profile={profile} height={W * 1.18} />

      {chemistry && (
        <View style={{ paddingHorizontal: spacing.xs }}>
          <Text variant="label" color={colors.primaryDeep}>Chemistry</Text>
          <Text variant="heading" style={{ marginTop: 4 }}>{chemistry.headline}</Text>
        </View>
      )}

      {profile.intro ? (
        <Card>
          <Text variant="label" style={{ marginBottom: spacing.xs }}>{isSelf ? 'About me' : `About ${profile.name}`}</Text>
          <Text variant="body" style={{ fontSize: 16, lineHeight: 24 }}>{profile.intro}</Text>
        </Card>
      ) : null}

      {first && <PromptCard prompt={first} />}

      <Card style={{ gap: 10 }}>
        <Fact icon="compass" text={intentionLabel(profile.intention)} />
        <Fact icon="briefcase" text={profile.job} />
        <Fact icon="book-open" text={profile.education} />
        <Fact icon="home" text={profile.hometown ? `From ${profile.hometown}` : undefined} />
        <Fact icon="arrow-up" text={profile.heightCm ? `${profile.heightCm} cm` : undefined} />
        <Fact icon="globe" text={profile.languages.join(', ')} />
        <Fact icon="message-circle" text={comm ? comm.label : undefined} />
        {profile.pronouns && <Fact icon="user" text={profile.pronouns} />}
      </Card>

      {extraPhotos[0] !== undefined && <Photo source={extraPhotos[0]} style={styles.inlinePhoto} label={`${profile.name}, photo 2`} />}

      {chemistry && <ChemistryReasons result={chemistry} name={profile.name} />}

      <View>
        <SectionTitle>Interests</SectionTitle>
        <ChipRow>
          {profile.interests.map((i) => <Chip key={i} label={i} highlight={shared.has(i)} icon={shared.has(i) ? 'heart' : undefined} />)}
        </ChipRow>
      </View>

      {restPrompts.map((p) => <PromptCard key={p.question} prompt={p} />)}

      <View>
        <SectionTitle>Lifestyle</SectionTitle>
        <ChipRow>
          <Chip label={profile.lifestyle.diet} icon="coffee" />
          <Chip label={`Drinks: ${profile.lifestyle.drinking.toLowerCase()}`} icon="droplet" />
          <Chip label={`Smokes: ${profile.lifestyle.smoking.toLowerCase()}`} icon="wind" />
          <Chip label={`Works out: ${profile.lifestyle.workout.toLowerCase()}`} icon="activity" />
        </ChipRow>
      </View>

      {extraPhotos.slice(1).map((p, i) => <Photo key={i} source={p} style={styles.inlinePhoto} label={`${profile.name}, photo ${i + 3}`} />)}

      <Muted center style={{ marginTop: spacing.sm }}>
        Location is shown as a neighbourhood and rounded distance only.
      </Muted>
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { position: 'absolute', top: 12, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 22, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.45)' },
  dotActive: { backgroundColor: colors.white },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  nameBlock: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  inlinePhoto: { width: '100%', aspectRatio: 0.82, borderRadius: radius.xl },
});
