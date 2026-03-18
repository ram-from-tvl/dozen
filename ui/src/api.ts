import useSWR from 'swr';
import { useEffect, useState } from 'react';

const BASE_URL = 'http://localhost:5001';
const WS_URL = 'ws://localhost:5001/ws';

const fetcher = async (url: string) => {
  const res = await fetch(`${BASE_URL}${url}`);
  if (!res.ok) throw new Error('API Error');
  return res.json();
};

const textFetcher = async (url: string) => {
  const res = await fetch(`${BASE_URL}${url}`);
  if (!res.ok) throw new Error('API Error');
  return res.text();
};

export const useHealth = () => useSWR('/healthz', fetcher, { refreshInterval: 5000 });
export const useReady = () => useSWR('/ready', fetcher, { revalidateOnFocus: false });
export const useStatus = () => useSWR('/status', fetcher, { refreshInterval: 2000 });
export const useMetrics = () => useSWR('/metrics/summary', textFetcher, { refreshInterval: 1000 });

// Hook for fetching history and subscribing to WebSocket for real-time app updates
export function useSharedEventState() {
  const { data: initialHistory, error } = useSWR('/history', fetcher, { revalidateOnFocus: false });
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    if (initialHistory && events.length === 0) {
       setEvents(initialHistory);
    }
  }, [initialHistory]);

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        // Normalize websocket payload to match DB row structure to simplify UI
        const newEvent = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          alert_name: payload._meta_alertname || "Unknown Alert",
          severity: payload.plan?.severity || "info",
          diagnosis: payload.plan?.diagnosis || "",
          action: payload.plan?.action || "noop",
          target_id: payload.plan?.targetId || "",
          spend_usd: payload.spend_usd || 0.0,
          status: payload.status,
          reason: payload.reason || payload.error || ""
        };
        
        setEvents((prev) => [newEvent, ...prev]);
      } catch (err) {
        console.error("Failed to parse WS message", err);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  return { events, loading: !initialHistory && !error, error };
}
