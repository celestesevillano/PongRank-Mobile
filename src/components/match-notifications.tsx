import { useEffect } from 'react';

import { useSession } from '@/context/session';
import { useToast } from '@/context/toast';
import { useRealtime } from '@/hooks/use-realtime';
import { matchChannels, realtime } from '@/services/realtime';

type MatchPayload = { player1?: { name?: string }; player2?: { name?: string } | null };
type MatchEvent = { type?: string; match?: MatchPayload } & MatchPayload;

export function MatchNotifications() {
  const { player } = useSession();
  const { showToast } = useToast();
  const playerId = player?.id;

  useEffect(() => {
    if (!playerId) return;
    realtime.connect();
    return () => realtime.disconnect();
  }, [playerId]);

  const channels = playerId ? [matchChannels.invitation(playerId), matchChannels.joined(playerId), matchChannels.scoreProposed(playerId)] : [];

  useRealtime(channels, (body, destination) => {
    const event = (body ?? {}) as MatchEvent;
    if (destination.endsWith('/invitation')) showToast(`${event.player1?.name ?? 'Un jugador'} te retó a una partida`);
    else if (destination.endsWith('/joined')) showToast(`${event.match?.player2?.name ?? 'Un rival'} se unió a tu partida`);
    else showToast('Tu rival registró el marcador. Revísalo para confirmar.');
  });

  return null;
}
