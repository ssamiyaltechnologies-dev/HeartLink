import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { PROFILES, profileById } from '../data/profiles';
import { IncomingLike, Match, Message, Plan, Preferences, Profile, Settings } from '../data/types';
import { explainChemistry } from '../lib/chemistryEngine';

/**
 * Local app state for the prototype. Everything is mock data persisted to
 * AsyncStorage. Each action maps to a future backend call (Supabase RPC or
 * edge function), so screens never talk to storage directly.
 */

export type AuthStatus = 'signed-out' | 'onboarding' | 'active';

export interface State {
  hydrated: boolean;
  auth: AuthStatus;
  signInMethod?: 'phone' | 'email' | 'google';
  contact?: string;
  me: Profile;
  preferences: Preferences;
  settings: Settings;
  daily: { dateKey: string; ids: string[]; liked: string[]; passed: string[] };
  incomingLikes: IncomingLike[];
  matches: Match[];
  plans: Plan[];
  blocked: string[];
  reported: string[];
  deletionRequestedAt?: number;
}

export const EMPTY_ME: Profile = {
  id: 'me', name: '', age: 0, gender: 'Woman', area: '', distanceKm: 0, job: '', hometown: 'Hyderabad',
  languages: ['English'], intention: 'long-term', intro: '', interests: [],
  lifestyle: { drinking: 'Socially', smoking: 'No', workout: 'Sometimes', diet: 'Non-vegetarian' },
  communication: 'texter', personality: {}, prompts: [], photos: [],
  verification: { phone: false, selfie: false, profile: 'none' },
};

const initialState: State = {
  hydrated: false,
  auth: 'signed-out',
  me: EMPTY_ME,
  preferences: { interestedIn: ['Man'], ageMin: 23, ageMax: 34, maxDistanceKm: 15, intentions: [] },
  settings: { showArea: true, readReceipts: true, notifyMatches: true, notifyMessages: true, notifyDaily5: true, notifyPlans: true, paused: false, shareApproxLocation: true },
  daily: { dateKey: '', ids: [], liked: [], passed: [] },
  incomingLikes: [],
  matches: [],
  plans: [],
  blocked: [],
  reported: [],
};

type Action =
  | { type: 'hydrate'; state: Partial<State> }
  | { type: 'signIn'; method: 'phone' | 'email' | 'google'; contact: string }
  | { type: 'updateMe'; patch: Partial<Profile> }
  | { type: 'completeOnboarding' }
  | { type: 'setPreferences'; patch: Partial<Preferences> }
  | { type: 'setSettings'; patch: Partial<Settings> }
  | { type: 'setDaily'; daily: State['daily'] }
  | { type: 'likeDaily'; id: string }
  | { type: 'passDaily'; id: string }
  | { type: 'addMatch'; match: Match }
  | { type: 'removeIncomingLike'; id: string }
  | { type: 'addMessage'; profileId: string; message: Message; unread?: boolean }
  | { type: 'markRead'; profileId: string }
  | { type: 'unmatch'; id: string }
  | { type: 'block'; id: string }
  | { type: 'unblock'; id: string }
  | { type: 'report'; id: string }
  | { type: 'addPlan'; plan: Plan }
  | { type: 'updatePlan'; id: string; patch: Partial<Plan> }
  | { type: 'requestDeletion' }
  | { type: 'restoreAccount' }
  | { type: 'signOut' }
  | { type: 'reset' };

function reducer(state: State, a: Action): State {
  switch (a.type) {
    case 'hydrate': return { ...state, ...a.state, hydrated: true };
    case 'signIn': {
      const resumed = state.me.name && state.auth !== 'signed-out';
      return {
        ...state,
        auth: resumed ? state.auth : state.me.name ? 'active' : 'onboarding',
        signInMethod: a.method, contact: a.contact,
        me: { ...state.me, verification: { ...state.me.verification, phone: state.me.verification.phone || a.method === 'phone' } },
      };
    }
    case 'updateMe': return { ...state, me: { ...state.me, ...a.patch } };
    case 'completeOnboarding': return { ...state, auth: 'active', me: { ...state.me, verification: { ...state.me.verification, profile: 'in-review' } } };
    case 'setPreferences': return { ...state, preferences: { ...state.preferences, ...a.patch } };
    case 'setSettings': return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'setDaily': return { ...state, daily: a.daily };
    case 'likeDaily': return { ...state, daily: { ...state.daily, liked: [...new Set([...state.daily.liked, a.id])] } };
    case 'passDaily': return { ...state, daily: { ...state.daily, passed: [...new Set([...state.daily.passed, a.id])] } };
    case 'addMatch':
      if (state.matches.some((m) => m.profileId === a.match.profileId)) return state;
      return { ...state, matches: [a.match, ...state.matches], incomingLikes: state.incomingLikes.filter((l) => l.profileId !== a.match.profileId) };
    case 'removeIncomingLike': return { ...state, incomingLikes: state.incomingLikes.filter((l) => l.profileId !== a.id) };
    case 'addMessage':
      return {
        ...state,
        matches: state.matches.map((m) => m.profileId === a.profileId
          ? { ...m, messages: [...m.messages, a.message], unread: a.unread ? m.unread + 1 : m.unread }
          : m),
      };
    case 'markRead': return { ...state, matches: state.matches.map((m) => (m.profileId === a.profileId ? { ...m, unread: 0 } : m)) };
    case 'unmatch':
      return { ...state, matches: state.matches.filter((m) => m.profileId !== a.id), plans: state.plans.map((p) => (p.profileId === a.id && p.status !== 'completed' ? { ...p, status: 'cancelled' } : p)) };
    case 'block':
      return {
        ...state,
        blocked: [...new Set([...state.blocked, a.id])],
        matches: state.matches.filter((m) => m.profileId !== a.id),
        incomingLikes: state.incomingLikes.filter((l) => l.profileId !== a.id),
        plans: state.plans.map((p) => (p.profileId === a.id && p.status !== 'completed' ? { ...p, status: 'cancelled' } : p)),
      };
    case 'unblock': return { ...state, blocked: state.blocked.filter((b) => b !== a.id) };
    case 'report': return { ...state, reported: [...new Set([...state.reported, a.id])] };
    case 'addPlan': return { ...state, plans: [a.plan, ...state.plans] };
    case 'updatePlan': return { ...state, plans: state.plans.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)) };
    case 'requestDeletion': return { ...state, deletionRequestedAt: Date.now(), settings: { ...state.settings, paused: true } };
    case 'restoreAccount': return { ...state, deletionRequestedAt: undefined, settings: { ...state.settings, paused: false } };
    case 'signOut': return { ...state, auth: 'signed-out' };
    case 'reset': return { ...initialState, hydrated: true };
  }
}

const STORAGE_KEY = 'chemistry.state.v1';

export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const uid = () => Math.random().toString(36).slice(2, 10);

const AUTO_REPLIES = [
  'Ha, that is a very good point. Tell me more?',
  'Okay, you have my attention. What does your ideal weekend look like?',
  'I was hoping you would say that.',
  'That sounds lovely. Have you been to Lamakaan recently?',
  'Honestly, same. Chai or coffee person?',
  'You have excellent taste, I must say.',
];

// Profiles that will "like you back" when you like them in Discover (demo only).
const RECIPROCATES = new Set(['ananya', 'kabir', 'ishita', 'sid', 'divya', 'rohan', 'sanjana', 'zoya']);

function seedLikesAndMatches(): Pick<State, 'incomingLikes' | 'matches'> {
  const now = Date.now();
  const h = 3600_000;
  return {
    incomingLikes: [
      { profileId: 'meher', note: 'A fellow old-city walker! Have you done the Paigah Tombs at sunrise?', likedWhat: 'Your prompt about Hyderabad evenings', at: now - 2 * h },
      { profileId: 'vikram', likedWhat: 'Your photo', at: now - 6 * h },
      { profileId: 'tara', note: 'Your sketching interest made me smile. Draw-off at Shilparamam?', likedWhat: 'Your interests', at: now - 20 * h },
      { profileId: 'arjun', note: 'I will cook, you judge. Deal?', likedWhat: 'Your intro', at: now - 30 * h },
    ],
    matches: [
      {
        profileId: 'ishita', matchedAt: now - 26 * h, unread: 1,
        messages: [
          { id: uid(), from: 'system', text: 'You matched with Ishita. Say hello when you are ready.', at: now - 26 * h },
          { id: uid(), from: 'them', text: 'Hi! Your profile said you love museums. Salar Jung or the State Museum?', at: now - 25 * h },
          { id: uid(), from: 'me', text: 'Salar Jung, purely for the musical clock. You?', at: now - 24 * h },
          { id: uid(), from: 'them', text: 'Same! We should go watch it chime sometime.', at: now - 3 * h },
        ],
      },
      {
        profileId: 'sid', matchedAt: now - 50 * h, unread: 0,
        messages: [
          { id: uid(), from: 'system', text: 'You matched with Siddharth. Say hello when you are ready.', at: now - 50 * h },
          { id: uid(), from: 'me', text: 'Hampi on a cycle, twice? I need the full story.', at: now - 48 * h },
          { id: uid(), from: 'them', text: 'Flat tyre at Virupapura Gaddi, a very kind coconut seller, and the best sunset of my life.', at: now - 47 * h },
        ],
      },
    ],
  };
}

interface Ctx {
  state: State;
  me: Profile;
  actions: ReturnType<typeof makeActions>;
  visibleProfiles: Profile[];
}

const AppContext = createContext<Ctx | null>(null);

function makeActions(dispatch: React.Dispatch<Action>, getState: () => State) {
  const replyTimers: ReturnType<typeof setTimeout>[] = [];
  const scheduleReply = (profileId: string, delay = 1800) => {
    replyTimers.push(setTimeout(() => {
      if (!getState().matches.some((m) => m.profileId === profileId)) return;
      const text = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
      dispatch({ type: 'addMessage', profileId, message: { id: uid(), from: 'them', text, at: Date.now() }, unread: true });
    }, delay));
  };

  const createMatch = (profileId: string, firstMessage?: string) => {
    const p = profileById(profileId);
    const now = Date.now();
    const messages: Message[] = [{ id: uid(), from: 'system', text: `You matched with ${p?.name}. Say hello when you are ready.`, at: now }];
    if (firstMessage) messages.push({ id: uid(), from: 'them', text: firstMessage, at: now - 1000 });
    dispatch({ type: 'addMatch', match: { profileId, matchedAt: now, messages, unread: firstMessage ? 1 : 0 } });
  };

  return {
    signIn: (method: 'phone' | 'email' | 'google', contact: string) => dispatch({ type: 'signIn', method, contact }),
    updateMe: (patch: Partial<Profile>) => dispatch({ type: 'updateMe', patch }),
    completeOnboarding: () => {
      dispatch({ type: 'completeOnboarding' });
      const seed = seedLikesAndMatches();
      const s = getState();
      if (!s.incomingLikes.length && !s.matches.length) {
        dispatch({ type: 'hydrate', state: { ...seed } });
      }
      // Simulated human review of the profile (would be a moderation queue).
      setTimeout(() => dispatch({ type: 'updateMe', patch: { verification: { ...getState().me.verification, profile: 'verified' } } }), 20000);
    },
    setPreferences: (patch: Partial<Preferences>) => dispatch({ type: 'setPreferences', patch }),
    setSettings: (patch: Partial<Settings>) => dispatch({ type: 'setSettings', patch }),
    setDaily: (daily: State['daily']) => dispatch({ type: 'setDaily', daily }),
    /** Returns true when the like is mutual and a match was created. */
    likeProfile: (id: string, note?: string): boolean => {
      dispatch({ type: 'likeDaily', id });
      const s = getState();
      const theyLikedMe = s.incomingLikes.some((l) => l.profileId === id);
      if (theyLikedMe || RECIPROCATES.has(id)) {
        createMatch(id, note ? undefined : undefined);
        if (note) dispatch({ type: 'addMessage', profileId: id, message: { id: uid(), from: 'me', text: note, at: Date.now() } });
        scheduleReply(id, 2500);
        return true;
      }
      return false;
    },
    passProfile: (id: string) => dispatch({ type: 'passDaily', id }),
    acceptLike: (id: string) => {
      const like = getState().incomingLikes.find((l) => l.profileId === id);
      createMatch(id, like?.note);
    },
    dismissLike: (id: string) => dispatch({ type: 'removeIncomingLike', id }),
    sendMessage: (profileId: string, text: string) => {
      dispatch({ type: 'addMessage', profileId, message: { id: uid(), from: 'me', text, at: Date.now() } });
      scheduleReply(profileId);
    },
    markRead: (profileId: string) => dispatch({ type: 'markRead', profileId }),
    unmatch: (id: string) => dispatch({ type: 'unmatch', id }),
    block: (id: string) => dispatch({ type: 'block', id }),
    unblock: (id: string) => dispatch({ type: 'unblock', id }),
    report: (id: string) => dispatch({ type: 'report', id }),
    proposePlan: (plan: Omit<Plan, 'id' | 'status' | 'checkedIn' | 'createdAt'>) => {
      const id = uid();
      dispatch({ type: 'addPlan', plan: { ...plan, id, status: 'proposed', checkedIn: false, createdAt: Date.now() } });
      dispatch({ type: 'addMessage', profileId: plan.profileId, message: { id: uid(), from: 'me', text: 'Suggested a plan', at: Date.now(), kind: 'plan', planId: id } });
      // Demo: the other person accepts shortly after.
      setTimeout(() => {
        if (getState().plans.find((p) => p.id === id)?.status !== 'proposed') return;
        dispatch({ type: 'updatePlan', id, patch: { status: 'confirmed' } });
        dispatch({ type: 'addMessage', profileId: plan.profileId, message: { id: uid(), from: 'them', text: 'Yes! That plan sounds perfect. See you there.', at: Date.now() }, unread: true });
      }, 4000);
      return id;
    },
    updatePlan: (id: string, patch: Partial<Plan>) => dispatch({ type: 'updatePlan', id, patch }),
    requestDeletion: () => dispatch({ type: 'requestDeletion' }),
    restoreAccount: () => dispatch({ type: 'restoreAccount' }),
    signOut: () => dispatch({ type: 'signOut' }),
    reset: () => { replyTimers.forEach(clearTimeout); dispatch({ type: 'reset' }); },
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const ref = useRef(state);
  ref.current = state;
  const getState = useCallback(() => ref.current, []);
  const actions = useMemo(() => makeActions(dispatch, getState), [getState]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => dispatch({ type: 'hydrate', state: raw ? JSON.parse(raw) : {} }))
      .catch(() => dispatch({ type: 'hydrate', state: {} }));
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated, ...rest } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(rest)).catch(() => {});
  }, [state]);

  const visibleProfiles = useMemo(() => PROFILES.filter((p) => !state.blocked.includes(p.id)), [state.blocked]);

  const value = useMemo(() => ({ state, me: state.me, actions, visibleProfiles }), [state, actions, visibleProfiles]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

/** Daily 5 selection: filter by preferences, rank with the Chemistry Engine. */
export function pickDailyFive(state: State): string[] {
  const { preferences: pr, me, blocked, matches } = state;
  const matched = new Set(matches.map((m) => m.profileId));
  const pool = PROFILES.filter((p) =>
    !blocked.includes(p.id) && !matched.has(p.id) &&
    pr.interestedIn.includes(p.gender) && p.age >= pr.ageMin && p.age <= pr.ageMax &&
    p.distanceKm <= pr.maxDistanceKm && (pr.intentions.length === 0 || pr.intentions.includes(p.intention)));
  return pool
    .map((p) => ({ id: p.id, rank: explainChemistry(me, p).rank }))
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 5)
    .map((x) => x.id);
}
