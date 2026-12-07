import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGameStore } from '../store/gameStore.js';
import { TeamSelect } from '../components/TeamSelect/TeamSelect.js';
import { DraftLayout } from '../components/TeamSelect/DraftLayout.js';
import { ChatBox } from '../components/ChatBox/ChatBox.js';
import { OnlineUnavailableScreen } from '../components/ui/OfflineNotice.js';
import { getSocket } from '../net/socket.js';
import { C2S, TEAM_SIZE } from '@muw/shared';

export function Lobby() {
  const { code = '' } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const me = useGameStore(s => s.me);
  const state = useGameStore(s => s.state);
  const chat = useGameStore(s => s.chat);
  const server = useGameStore(s => s.server);

  const myPlayer = state?.players.find(p => p.userId === me?.userId);
  const opponent = state?.players.find(p => p.userId !== me?.userId);

  useEffect(() => {
    if (state?.phase === 'active') navigate(`/r/${code}/play`, { replace: true });
  }, [state?.phase, navigate, code]);

  function send(event: string, payload: unknown): void { getSocket()?.emit(event, payload); }

  if (server === 'offline' && (!state || state.code !== code)) return <OnlineUnavailableScreen code={code} />;

  if (!state || state.code !== code) {
    return (
      <div className="h-dvh flex items-center justify-center t-typed text-chalk-2" role="status">
        Joining room {code}…
      </div>
    );
  }

  const picks = myPlayer?.picks ?? [];
  const canReady = picks.length === TEAM_SIZE && !!myPlayer?.leader;
  const status = myPlayer?.ready ? 'Ready. Waiting for your opponent.'
    : canReady ? 'Squad complete. Press Ready.'
    : picks.length === TEAM_SIZE ? 'Tap a squad member again to make them leader.'
    : `Pick ${TEAM_SIZE - picks.length} more.`;

  return (
    <DraftLayout
      title={`Room ${code}`}
      subtitle={(
        <>
          {state.players.length} of 2 players{opponent && !opponent.connected ? ' · opponent offline' : ''}. Share the code with a friend.
        </>
      )}
      onBack={() => { getSocket()?.emit(C2S.roomLeave); navigate('/'); }}
      backLabel="Leave"
      picks={picks}
      leader={myPlayer?.leader ?? null}
      status={status}
      action={(
        <button
          className="btn btn-primary"
          disabled={!canReady}
          onClick={() => { send(C2S.teamReady, { ready: !myPlayer?.ready }); }}
        >
          {myPlayer?.ready ? 'Unready' : 'Ready'}
        </button>
      )}
      aside={<ChatBox messages={chat} onSend={(text) => { send(C2S.chatSend, { text }); }} />}
    >
      <TeamSelect
        myPicks={picks}
        myLeader={myPlayer?.leader ?? null}
        opponentPicks={opponent?.picks ?? []}
        locked={!!myPlayer?.ready}
        onPick={(name) => { send(C2S.teamPick, { championName: name }); }}
        onUnpick={(name) => { send(C2S.teamUnpick, { championName: name }); }}
        onSetLeader={(name) => { send(C2S.teamSetLeader, { championName: name }); }}
      />
    </DraftLayout>
  );
}
