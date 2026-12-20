import type { DailyGame } from '../types/game';

export const MY_GAMES: DailyGame[] = [
  {
    id: 'all-in',
    name: 'All-In',
    url: 'https://playallin.vercel.app/',
    accentColor: '#E0A83E',
    icon: '/icons/all-in.svg',
    category: 'Trivia',
    note: '10 daily trivia questions. Bet your points, double up, or lock in early.',
  },
  {
    id: 'the-sweet-spot',
    name: 'The Sweet Spot',
    url: 'https://the-sweet-spot-seven.vercel.app/',
    accentColor: '#3b82f6',
    icon: '/icons/the-sweet-spot.svg',
    category: 'Trivia',
    note: '5 daily numeric rounds. Dial in on the scale to hit the exact Bullseye.',
  },
  {
    id: 'constraint-squeeze',
    name: 'Constraint Squeeze',
    url: 'https://constraint-squeeze.vercel.app/',
    accentColor: '#48D678',
    icon: '/icons/constraint-squeeze.svg',
    category: 'Puzzle',
    note: '5 tightening survival rounds. Stack stricter filters — no repeating answers.',
  },
];

export function getStarterGames(): DailyGame[] {
  return MY_GAMES.map((g) => ({ ...g }));
}
