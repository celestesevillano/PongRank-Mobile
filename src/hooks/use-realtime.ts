import { useEffect, useRef } from 'react';

import { realtime } from '@/services/realtime';

export function useRealtime(destinations: string[], onMessage: (body: unknown, destination: string) => void) {
  const handler = useRef(onMessage);
  useEffect(() => {
    handler.current = onMessage;
  }, [onMessage]);

  const key = destinations.join('|');

  useEffect(() => {
    if (!key) return;
    const unsubscribers = key.split('|').map((destination) => realtime.subscribe(destination, (body) => handler.current(body, destination)));
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [key]);
}
