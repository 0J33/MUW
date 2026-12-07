import { create } from 'zustand';
import type { ChatMessage, GameStateView } from '@muw/shared';

// Reachability of the online API. 'connecting' while the first /api/me +
// socket handshake is in flight, 'online' once the socket is connected,
// 'offline' when either fails (the API host is down or unreachable).
export type ServerStatus = 'connecting' | 'online' | 'offline';

export interface GameStore {
  server: ServerStatus;
  setServer: (s: ServerStatus) => void;
  retryToken: number;
  retryServer: () => void;
  me: { userId: string; username: string } | null;
  state: GameStateView | null;
  chat: ChatMessage[];
  lastError: { code: string; message: string } | null;
  setMe: (me: { userId: string; username: string }) => void;
  setState: (s: GameStateView) => void;
  appendChat: (m: ChatMessage) => void;
  replaceChat: (msgs: ChatMessage[]) => void;
  setError: (e: { code: string; message: string } | null) => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  server: 'connecting',
  setServer: (server) => { set({ server }); },
  retryToken: 0,
  retryServer: () => { set(prev => ({ server: 'connecting', retryToken: prev.retryToken + 1 })); },
  me: null,
  state: null,
  chat: [],
  lastError: null,
  setMe: (me) => { set({ me }); },
  setState: (s) => { set({ state: s }); },
  appendChat: (m) => { set(prev => ({ chat: [...prev.chat, m].slice(-200) })); },
  replaceChat: (msgs) => { set({ chat: msgs.slice(-200) }); },
  setError: (e) => { set({ lastError: e }); },
  reset: () => { set({ state: null, chat: [], lastError: null }); },
}));
