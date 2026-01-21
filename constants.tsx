
import { OrbState } from './types';

export const ORB_COLORS: Record<OrbState, string> = {
  [OrbState.IDLE]: '#0055ff',
  [OrbState.LISTENING]: '#0099ff',
  [OrbState.THINKING]: '#00bbff',
  [OrbState.SPEAKING]: '#00ddff',
  [OrbState.MUSIC]: '#00ff88',
  [OrbState.SPOTIFY]: '#1DB954',
  [OrbState.MUTED]: '#ff3333',
};

export const MOCK_PLAYLIST = [
  { id: '1', title: 'Starboy', artist: 'The Weeknd', genre: 'Pop', mood: 'Vibe' },
  { id: '2', title: 'Blinding Lights', artist: 'The Weeknd', genre: 'Synth-pop', mood: 'High Energy' },
  { id: '3', title: 'After Hours', artist: 'The Weeknd', genre: 'R&B', mood: 'Melancholy' },
  { id: '4', title: 'Neural Flow', artist: 'Nexar Systems', genre: 'Industrial', mood: 'Intense' },
];

export const HUD_SYSTEM_STATS = [
  { label: 'CPU', value: 42, secondary: 'LOAD: 12%' },
  { label: 'MEM', value: 68, secondary: 'SWAP: 1.2GB' },
  { label: 'THM', value: 38, secondary: 'CORE: 38°C' },
];
