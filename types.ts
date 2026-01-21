
export enum OrbState {
  IDLE = 'idle',
  LISTENING = 'listening',
  THINKING = 'thinking',
  SPEAKING = 'speaking',
  MUSIC = 'music',
  SPOTIFY = 'spotify',
  MUTED = 'muted'
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  genre: string;
  mood: string;
}

export interface FileItem {
  id: string;
  name: string;
  size: string;
  type: 'doc' | 'code' | 'data' | 'system';
  status: 'stored' | 'downloading' | 'completed';
  progress?: number;
}

export interface TranscriptionItem {
  type: 'user' | 'ai';
  text: string;
  groundingUrls?: { uri: string; title: string }[];
}
