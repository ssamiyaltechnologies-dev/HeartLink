export type PhotoSource = number | string; // bundled asset id or local file uri

export type Gender = 'Woman' | 'Man' | 'Non-binary';
export type Intention = 'long-term' | 'long-term-open' | 'short-term-open' | 'casual' | 'figuring-out';
export type CommunicationStyle = 'texter' | 'caller' | 'in-person';

export interface Prompt {
  question: string;
  answer: string;
}

export interface Lifestyle {
  drinking: 'Never' | 'Socially' | 'Regularly';
  smoking: 'No' | 'Sometimes' | 'Yes';
  workout: 'Rarely' | 'Sometimes' | 'Often';
  diet: 'Vegetarian' | 'Eggetarian' | 'Non-vegetarian' | 'Vegan';
}

export interface Verification {
  phone: boolean;
  selfie: boolean;
  profile: 'none' | 'in-review' | 'verified';
}

export interface Profile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  pronouns?: string;
  area: string;
  distanceKm: number; // rounded, never precise
  job: string;
  education?: string;
  hometown: string;
  heightCm?: number;
  languages: string[];
  intention: Intention;
  intro: string;
  interests: string[];
  lifestyle: Lifestyle;
  communication: CommunicationStyle;
  personality: Record<string, string>;
  prompts: Prompt[];
  photos: PhotoSource[];
  verification: Verification;
}

export interface Message {
  id: string;
  from: 'me' | 'them' | 'system';
  text: string;
  at: number;
  kind?: 'text' | 'plan';
  planId?: string;
}

export interface Match {
  profileId: string;
  matchedAt: number;
  messages: Message[];
  unread: number;
}

export interface IncomingLike {
  profileId: string;
  note?: string;
  likedWhat?: string;
  at: number;
}

export interface Plan {
  id: string;
  profileId: string;
  placeId: string;
  when: string;
  status: 'proposed' | 'confirmed' | 'completed' | 'cancelled';
  checkInReminder: boolean;
  trustedContact?: string;
  checkedIn: boolean;
  createdAt: number;
}

export interface Place {
  id: string;
  name: string;
  area: string;
  kind: 'Coffee' | 'Outdoors' | 'Culture' | 'Food' | 'Activity';
  description: string;
  whyPublic: string;
  bestTime: string;
  photo: number;
}

export interface Preferences {
  interestedIn: Gender[];
  ageMin: number;
  ageMax: number;
  maxDistanceKm: number;
  intentions: Intention[];
}

export interface Settings {
  showArea: boolean;
  readReceipts: boolean;
  notifyMatches: boolean;
  notifyMessages: boolean;
  notifyDaily5: boolean;
  notifyPlans: boolean;
  paused: boolean;
  shareApproxLocation: boolean;
}
