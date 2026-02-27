import { ref } from "vue";

type AnalyticsPeriod = "week" | "month" | "all";

type HomeEvent = {
  id: string;
  event_name: string;
  target?: string | null;
  product_id?: string | null;
  session_id: string;
  created_at: string;
};

export const useHomeAnalytics = () => {
  const { $supabase } = useNuxtApp();

  const loading = ref(false);
  const error = ref<string | null>(null);
  const events = ref<HomeEvent[]>([]);

  const getFromDate = (period: AnalyticsPeriod) => {
    if (period === "all") return null;

    const date = new Date();
    if (period === "week") date.setDate(date.getDate() - 7);
    if (period === "month") date.setDate(date.getDate() - 30);
    return date.toISOString();
  };

  const fetchEvents = async (period: AnalyticsPeriod) => {
    loading.value = true;
    error.value = null;

    try {
      const from = getFromDate(period);
      const query = $supabase
        .from("home_events")
        .select("id, event_name, target, product_id, session_id, created_at")
        .order("created_at", { ascending: false })
        .limit(300);

      const { data, error: fetchError } = await (from ? query.gte("created_at", from) : query);
      if (fetchError) throw new Error(fetchError.message);

      events.value = (data as HomeEvent[] | null) ?? [];
    } catch (fetchErr: unknown) {
      error.value = fetchErr instanceof Error ? fetchErr.message : "Failed to load analytics";
      events.value = [];
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    error,
    events,
    fetchEvents,
  };
};
