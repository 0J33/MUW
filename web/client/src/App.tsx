import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Menu } from './routes/Menu.js';
import { Lobby } from './routes/Lobby.js';
import { Match } from './routes/Match.js';
import { LocalMatch } from './routes/LocalMatch.js';
import { AiMatch } from './routes/AiMatch.js';
import { fetchMe, getUsername } from './net/session.js';
import { connectSocket, disconnectSocket } from './net/socket.js';
import { useGameStore } from './store/gameStore.js';

export function App() {
  const setMe = useGameStore(s => s.setMe);
  const setState = useGameStore(s => s.setState);
  const appendChat = useGameStore(s => s.appendChat);
  const setError = useGameStore(s => s.setError);
  const setServer = useGameStore(s => s.setServer);
  const retryToken = useGameStore(s => s.retryToken);

  // Online is optional: hotseat and AI never touch the network. If the API
  // is unreachable we mark the server offline and let the menu say so,
  // instead of leaving the online controls silently disabled.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      let me;
      try {
        me = await fetchMe();
      } catch {
        if (!cancelled) setServer('offline');
        return;
      }
      if (cancelled) return;
      setMe(me);
      const username = getUsername() || 'Guest';
      const socket = connectSocket({ userId: me.userId, username });
      socket.on('connect', () => { setServer('online'); });
      socket.on('disconnect', () => { setServer('connecting'); });
      socket.on('connect_error', () => { setServer('offline'); });
      socket.on('state', (s) => { setState(s); });
      socket.on('chat:message', (m) => { appendChat(m); });
      socket.on('error', (e) => { setError(e); });
    })();
    return () => { cancelled = true; };
  }, [setMe, setState, appendChat, setError, setServer, retryToken]);

  useEffect(() => () => { disconnectSocket(); }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<Menu />} />
        <Route path="/r/:code" element={<Lobby />} />
        <Route path="/r/:code/play" element={<Match />} />
        <Route path="/local" element={<LocalMatch />} />
        <Route path="/ai" element={<AiMatch />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  );
}
