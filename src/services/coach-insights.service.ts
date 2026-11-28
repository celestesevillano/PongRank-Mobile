import { http } from '@/services/http';
import type { CoachInsightsResponse } from '@/types/api';

export const coachInsightsService = {
  get: (playerId: number, signal?: AbortSignal) =>
    http
      .get<CoachInsightsResponse>(`/training-sessions/players/${playerId}/insights`, { signal })
      .then((r) => r.data),
};
