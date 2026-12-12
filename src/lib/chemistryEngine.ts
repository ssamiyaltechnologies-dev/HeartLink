/**
 * Chemistry Engine (client-side mock).
 *
 * Produces human-readable reasons two people might click. It never shows a
 * numeric compatibility score to users. The internal `rank` is only used to
 * order the Daily 5. In production this runs in a trusted backend function so
 * the matching logic and other people's answers never ship to the client.
 */
import { COMMUNICATION, PERSONALITY_QUESTIONS, intentionLabel } from '../data/options';
import { Intention, Profile } from '../data/types';

export type ReasonKind = 'interests' | 'intention' | 'communication' | 'lifestyle' | 'personality' | 'languages' | 'area';

export interface ChemistryReason {
  kind: ReasonKind;
  icon: string; // Feather icon name
  title: string;
  detail: string;
}

export interface ChemistryResult {
  headline: string;
  reasons: ChemistryReason[];
  sharedInterests: string[];
  rank: number;
}

const INTENTION_FAMILY: Record<Intention, number> = {
  'long-term': 0, 'long-term-open': 0.5, 'short-term-open': 1.5, casual: 2, 'figuring-out': 1,
};

const joinNice = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

export function explainChemistry(me: Partial<Profile>, them: Profile): ChemistryResult {
  const reasons: ChemistryReason[] = [];
  let rank = 0;

  const shared = (me.interests ?? []).filter((i) => them.interests.includes(i));
  if (shared.length) {
    rank += shared.length * 3;
    reasons.push({
      kind: 'interests', icon: 'heart',
      title: shared.length > 1 ? `${shared.length} interests in common` : 'A shared interest',
      detail: `You both chose ${joinNice(shared.slice(0, 3).map((s) => s.toLowerCase()))}.`,
    });
  }

  if (me.intention) {
    const gap = Math.abs(INTENTION_FAMILY[me.intention] - INTENTION_FAMILY[them.intention]);
    if (gap <= 0.5) {
      rank += 5;
      reasons.push({
        kind: 'intention', icon: 'compass',
        title: 'Looking for similar things',
        detail: me.intention === them.intention
          ? `You are both looking for: ${intentionLabel(them.intention).toLowerCase()}.`
          : `${them.name} is looking for ${intentionLabel(them.intention).toLowerCase()}, close to what you want.`,
      });
    }
  }

  if (me.communication && me.communication === them.communication) {
    rank += 3;
    const c = COMMUNICATION.find((x) => x.key === them.communication);
    reasons.push({ kind: 'communication', icon: 'message-circle', title: 'Same communication style', detail: `You are both a "${c?.label.toLowerCase()}". ${c?.description}.` });
  }

  const personalityMatches = PERSONALITY_QUESTIONS.filter((q) => me.personality?.[q.key] && me.personality[q.key] === them.personality[q.key]);
  if (personalityMatches.length) {
    rank += personalityMatches.length * 2;
    const q = personalityMatches[0];
    reasons.push({
      kind: 'personality', icon: 'feather',
      title: personalityMatches.length > 1 ? `${personalityMatches.length} matching answers` : 'A matching answer',
      detail: `"${q.question}" You both said: ${them.personality[q.key].toLowerCase()}.`,
    });
  }

  if (me.lifestyle) {
    const same: string[] = [];
    if (me.lifestyle.diet === them.lifestyle.diet) same.push(them.lifestyle.diet.toLowerCase());
    if (me.lifestyle.drinking === them.lifestyle.drinking) same.push(`drinks ${them.lifestyle.drinking.toLowerCase()}`.replace('drinks never', 'doesn’t drink'));
    if (me.lifestyle.workout === them.lifestyle.workout) same.push(`works out ${them.lifestyle.workout.toLowerCase()}`);
    if (same.length) {
      rank += same.length;
      reasons.push({ kind: 'lifestyle', icon: 'sun', title: 'Similar everyday rhythm', detail: `Both of you: ${joinNice(same)}.` });
    }
  }

  const langs = (me.languages ?? []).filter((l) => them.languages.includes(l) && l !== 'English');
  if (langs.length) {
    rank += 1;
    reasons.push({ kind: 'languages', icon: 'globe', title: 'Common languages', detail: `You both speak ${joinNice(langs)}.` });
  }

  if (them.distanceKm <= 6) {
    rank += 1;
    reasons.push({ kind: 'area', icon: 'map-pin', title: 'Close by', detail: `${them.name} is in ${them.area}, roughly ${them.distanceKm} km away.` });
  }

  const headline = shared.length >= 2
    ? `You both love ${shared[0].toLowerCase()} and ${shared[1].toLowerCase()}`
    : shared.length === 1
      ? `You both love ${shared[0].toLowerCase()}`
      : reasons[0]?.title ?? `Someone new to meet in ${them.area}`;

  return { headline, reasons, sharedInterests: shared, rank };
}
