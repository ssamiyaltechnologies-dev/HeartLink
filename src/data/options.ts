import { CommunicationStyle, Intention } from './types';

export const HYDERABAD_AREAS = [
  'Banjara Hills', 'Jubilee Hills', 'Gachibowli', 'HITEC City', 'Kondapur', 'Madhapur', 'Begumpet',
  'Secunderabad', 'Kukatpally', 'Manikonda', 'Himayatnagar', 'Tolichowki', 'Ameerpet', 'Somajiguda',
  'Miyapur', 'Nallagandla', 'Tarnaka', 'Kokapet',
];

export const INTENTIONS: { key: Intention; label: string; description: string }[] = [
  { key: 'long-term', label: 'Long-term partner', description: 'Looking for something that lasts' },
  { key: 'long-term-open', label: 'Long-term, open to short', description: 'Serious, but no pressure' },
  { key: 'short-term-open', label: 'Short-term, open to long', description: 'Seeing where things go' },
  { key: 'casual', label: 'Something casual', description: 'Fun, light, honest' },
  { key: 'figuring-out', label: 'Still figuring it out', description: 'Open to the right person' },
];

export const intentionLabel = (k: Intention) => INTENTIONS.find((i) => i.key === k)?.label ?? k;

export const COMMUNICATION: { key: CommunicationStyle; label: string; description: string }[] = [
  { key: 'texter', label: 'Thoughtful texter', description: 'Long messages, good conversations' },
  { key: 'caller', label: 'Quick to call', description: 'Prefers a voice note or call early on' },
  { key: 'in-person', label: 'Better in person', description: 'Rather meet than chat for weeks' },
];

export const INTEREST_GROUPS: { title: string; items: string[] }[] = [
  { title: 'Food & drink', items: ['Filter coffee', 'Biryani trails', 'Irani chai', 'Home cooking', 'Street food', 'Baking', 'Craft beer', 'Tea tasting'] },
  { title: 'Outdoors', items: ['Weekend treks', 'Cycling', 'Running', 'Birdwatching', 'Road trips', 'Swimming', 'Gardening', 'Camping'] },
  { title: 'Culture', items: ['Indie music', 'Carnatic music', 'Ghazals', 'Theatre', 'Museums', 'Poetry', 'Stand-up comedy', 'Old Hyderabad walks'] },
  { title: 'Creative', items: ['Photography', 'Sketching', 'Pottery', 'Writing', 'Dance', 'Film', 'Design', 'Guitar'] },
  { title: 'Mind & body', items: ['Yoga', 'Badminton', 'Cricket', 'Bouldering', 'Meditation', 'Chess', 'Board games', 'Reading'] },
];

export const PERSONALITY_QUESTIONS: { key: string; question: string; options: string[] }[] = [
  { key: 'weekend', question: 'Your ideal Sunday looks like…', options: ['Slow morning, long brunch', 'Out early, back late', 'Plans with friends', 'Something new every time'] },
  { key: 'energy', question: 'At a party you are usually…', options: ['Finding the one good conversation', 'Meeting everyone', 'In the kitchen helping', 'Leaving early, happily'] },
  { key: 'conflict', question: 'When something bothers you…', options: ['I talk it out right away', 'I need time, then I talk', 'I write it down first', 'I let small things go'] },
  { key: 'plans', question: 'Spontaneous or planned?', options: ['Itinerary in a spreadsheet', 'Loose plan, open mind', 'Book the ticket, figure it out', 'Depends on the company'] },
  { key: 'love', question: 'You feel most cared for when someone…', options: ['Makes time for you', 'Says it out loud', 'Does the small things', 'Remembers the details'] },
];

export const PROMPT_QUESTIONS = [
  'A perfect evening in Hyderabad is…',
  'I will judge you, lovingly, if…',
  'The way to win me over is…',
  'My most controversial food opinion…',
  'A green flag I look for…',
  'Together we could…',
  'I am currently learning…',
  'My friends would describe me as…',
  'The best trip I have taken…',
  'Let us debate this…',
];

export const LANGUAGES = ['English', 'Telugu', 'Hindi', 'Urdu', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Malayalam'];
