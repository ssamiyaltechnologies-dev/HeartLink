import { PHOTOS } from './photos';
import { Place } from './types';

export const PLACES: Place[] = [
  { id: 'kbr', name: 'KBR Park morning walk', area: 'Jubilee Hills', kind: 'Outdoors', description: 'A shaded loop through one of the city’s greenest spaces. Easy to keep short or stretch into breakfast after.', whyPublic: 'Busy walking track with regular morning crowds.', bestTime: 'Weekends, 6:30 to 8:30 am', photo: PHOTOS[1] },
  { id: 'lamakaan', name: 'An evening at Lamakaan', area: 'Banjara Hills', kind: 'Culture', description: 'Open cultural space with talks, plays and inexpensive chai. Check the board for what is on.', whyPublic: 'Open courtyard, plenty of people around.', bestTime: 'Weekday evenings', photo: PHOTOS[6] },
  { id: 'salarjung', name: 'Salar Jung Museum', area: 'Darulshifa', kind: 'Culture', description: 'Wander the galleries and wait for the musical clock to chime. A conversation starter in every room.', whyPublic: 'Staffed public museum with ticketed entry.', bestTime: 'Weekday afternoons', photo: PHOTOS[2] },
  { id: 'shilparamam', name: 'Shilparamam crafts village', area: 'Madhapur', kind: 'Activity', description: 'Browse handloom stalls and try something hands-on together, like block printing.', whyPublic: 'Popular, well-lit, staffed venue.', bestTime: 'Late afternoon', photo: PHOTOS[4] },
  { id: 'necklace', name: 'Necklace Road sunset walk', area: 'Hussain Sagar', kind: 'Outdoors', description: 'Lakeside promenade with a view of the Buddha statue. Grab corn and chai from the carts.', whyPublic: 'Crowded promenade, especially at sunset.', bestTime: 'Around 5:30 pm', photo: PHOTOS[3] },
  { id: 'irani', name: 'Irani chai and Osmania biscuits', area: 'Abids', kind: 'Coffee', description: 'A classic, busy Irani café. Short, low-pressure, and very Hyderabad.', whyPublic: 'Busy café with table service.', bestTime: 'Any afternoon', photo: PHOTOS[0] },
  { id: 'durgam', name: 'Durgam Cheruvu lakefront', area: 'Madhapur', kind: 'Outdoors', description: 'Walk the lakefront under the cable bridge as the lights come on.', whyPublic: 'Popular, well-lit public area.', bestTime: 'Evening', photo: PHOTOS[5] },
  { id: 'chowmahalla', name: 'Chowmahalla Palace', area: 'Khilwat', kind: 'Culture', description: 'Courtyards, chandeliers and vintage cars. Pair it with lunch in the old city.', whyPublic: 'Ticketed heritage site with staff.', bestTime: 'Late morning', photo: PHOTOS[8] },
];

export const placeById = (id: string) => PLACES.find((p) => p.id === id);

export const TIME_SLOTS = ['Saturday morning', 'Saturday evening', 'Sunday morning', 'Sunday afternoon', 'Weekday evening'];
