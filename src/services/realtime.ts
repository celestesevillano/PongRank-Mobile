import { Client, type StompSubscription } from '@stomp/stompjs';

import { API_BASE_URL } from '@/lib/config';
import { tokenStore } from '@/services/token-store';

const WS_URL = `${API_BASE_URL.replace(/^http/, 'ws')}/ws`;
const RECONNECT_MS = 5000;
const HEARTBEAT_MS = 10000;

type Listener = (body: unknown) => void;

const listeners = new Map<string, Set<Listener>>();
const subscriptions = new Map<string, StompSubscription>();
let client: Client | null = null;

function parse(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

function attach(destination: string) {
  if (!client?.connected || subscriptions.has(destination)) return;
  const subscription = client.subscribe(destination, (message) => {
    const body = parse(message.body);
    listeners.get(destination)?.forEach((listener) => listener(body));
  });
  subscriptions.set(destination, subscription);
}

export const realtime = {
  connect() {
    if (client) return;
    const stomp = new Client({
      brokerURL: WS_URL,
      reconnectDelay: RECONNECT_MS,
      heartbeatIncoming: HEARTBEAT_MS,
      heartbeatOutgoing: HEARTBEAT_MS,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      beforeConnect: () => {
        const token = tokenStore.getAccess();
        stomp.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      },
      onConnect: () => {
        subscriptions.clear();
        listeners.forEach((_, destination) => attach(destination));
      },
    });
    client = stomp;
    stomp.activate();
  },

  disconnect() {
    const current = client;
    client = null;
    subscriptions.clear();
    void current?.deactivate();
  },

  subscribe(destination: string, listener: Listener) {
    const set = listeners.get(destination) ?? new Set<Listener>();
    set.add(listener);
    listeners.set(destination, set);
    attach(destination);

    return () => {
      set.delete(listener);
      if (set.size > 0) return;
      listeners.delete(destination);
      subscriptions.get(destination)?.unsubscribe();
      subscriptions.delete(destination);
    };
  },
};

export const matchChannels = {
  invitation: (playerId: number) => `/queue/matches/${playerId}/invitation`,
  joined: (playerId: number) => `/queue/matches/${playerId}/joined`,
  scoreProposed: (playerId: number) => `/queue/matches/${playerId}/score-proposed`,
  match: (matchId: number) => `/topic/matches/${matchId}`,
};
