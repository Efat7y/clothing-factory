type TrackPayload = {
  target?: string;
  productId?: string;
  metadata?: Record<string, unknown>;
};

const STORAGE_KEY = "mystore:home-session-id";

const randomId = () => {
  if (import.meta.client && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const getSessionId = () => {
  if (!import.meta.client) return "server-session";

  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) return existing;

  const created = randomId();
  localStorage.setItem(STORAGE_KEY, created);
  return created;
};

export const useHomeTracking = () => {
  const { $supabase } = useNuxtApp();

  const track = async (eventName: string, payload: TrackPayload = {}) => {
    try {
      const sessionId = getSessionId();

      await $supabase.from("home_events").insert({
        event_name: eventName,
        target: payload.target || null,
        product_id: payload.productId || null,
        session_id: sessionId,
        metadata: payload.metadata || {},
        created_at: new Date().toISOString(),
      });
    } catch {
      // Tracking should never break user experience.
    }
  };

  const trackHomeView = async () => {
    if (!import.meta.client) return;

    const marker = "mystore:home-view-tracked";
    if (sessionStorage.getItem(marker) === "1") return;
    sessionStorage.setItem(marker, "1");

    await track("home_view", {
      target: "home",
    });
  };

  return {
    track,
    trackHomeView,
  };
};
