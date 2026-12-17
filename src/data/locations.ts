/**
 * Choir locations, taken from the public pages of thegoodvibechoir.com.
 *
 * TO DO before release: replace every `whatsappUrl` with the real group invite
 * link for that location (WhatsApp > group > Invite via link > Copy link).
 * While a link is still the placeholder, the app shows a "coming soon" notice
 * instead of opening WhatsApp.
 */

export const WHATSAPP_PLACEHOLDER = 'https://chat.whatsapp.com/PLACEHOLDER';

export type Location = {
  id: string;
  name: string;
  venue: string;
  address: string;
  rehearsal: string;
  leaders: string;
  whatsappUrl: string;
  /** Demo mode only: songs shown for this location. Online, this comes from the location_songs table. */
  songIds: string[];
};

export const LOCATIONS: Location[] = [
  {
    id: 'brighton',
    name: 'Brighton',
    venue: 'The Unitarian Church',
    address: 'New Rd, Brighton, BN1 1UF',
    rehearsal: 'Wednesdays, 7:30pm to 9pm',
    leaders: 'Steph Brown and Kev Minney',
    whatsappUrl: WHATSAPP_PLACEHOLDER,
    songIds: ['song-01', 'song-02', 'song-03', 'song-04', 'song-05', 'song-06'],
  },
  {
    id: 'lewes',
    name: 'Lewes',
    venue: 'The Con Club',
    address: '139 High St, Lewes, BN7 1XS',
    rehearsal: 'Tuesdays, 7:30pm to 9pm',
    leaders: 'Steph Brown and Kev Minney',
    whatsappUrl: WHATSAPP_PLACEHOLDER,
    songIds: ['song-01', 'song-02', 'song-03', 'song-04', 'song-05', 'song-06'],
  },
  {
    id: 'shoreham',
    name: 'Shoreham-by-Sea',
    venue: 'The Shoreham Centre',
    address: '2 Pond Road, Shoreham-by-Sea, BN43 5WU',
    rehearsal: 'Mondays, 7:30pm to 9pm',
    leaders: 'Beccy Blaker',
    whatsappUrl: WHATSAPP_PLACEHOLDER,
    songIds: ['song-01', 'song-03', 'song-05', 'song-07', 'song-08'],
  },
  {
    id: 'worthing',
    name: 'Worthing',
    venue: "St George's, Worthing",
    address: "16 St George's Rd, Worthing, BN11 2DS",
    rehearsal: 'Thursdays, 7:30pm to 9pm',
    leaders: 'Jess Melody',
    whatsappUrl: WHATSAPP_PLACEHOLDER,
    songIds: ['song-02', 'song-04', 'song-06', 'song-07', 'song-08'],
  },
  {
    id: 'littlehampton',
    name: 'Littlehampton',
    venue: "St Catherine's Centre",
    address: '44 Beach Rd, Littlehampton, BN17 5JH',
    rehearsal: 'Tuesdays, 7:30pm to 9pm',
    leaders: 'Jess Melody',
    whatsappUrl: WHATSAPP_PLACEHOLDER,
    songIds: ['song-02', 'song-04', 'song-06', 'song-07', 'song-08'],
  },
  {
    id: 'bexhill',
    name: 'Bexhill-on-Sea',
    venue: "St John's Centre",
    address: 'Victoria Road, Bexhill-on-Sea, TN39 3PD',
    rehearsal: 'Wednesdays, 7:30pm to 9pm',
    leaders: 'Hana',
    whatsappUrl: WHATSAPP_PLACEHOLDER,
    songIds: ['song-01', 'song-03', 'song-05', 'song-07'],
  },
];

export function getLocation(id: string | undefined) {
  return LOCATIONS.find((l) => l.id === id);
}

export function hasRealWhatsappLink(location: Location) {
  return !location.whatsappUrl.includes('PLACEHOLDER');
}
