import { ref } from "vue";

export type StatsPeriod = "today" | "week" | "month" | "all";

export const useAdminStats = () => {
  const { $supabase } = useNuxtApp();

  const loading = ref(true);
  const error = ref<string | null>(null);

  const stats = ref({
    orders: 0,
    products: 0,
    users: 0,
    revenue: 0,
  });

  const dateFromForPeriod = (period: StatsPeriod) => {
    if (period === "all") return null;

    const now = new Date();
    const from = new Date(now);

    if (period === "today") {
      from.setHours(0, 0, 0, 0);
      return from.toISOString();
    }

    if (period === "week") {
      from.setDate(now.getDate() - 7);
      return from.toISOString();
    }

    from.setMonth(now.getMonth() - 1);
    return from.toISOString();
  };

  const fetchStats = async (period: StatsPeriod = "all") => {
    loading.value = true;
    error.value = null;

    try {
      const from = dateFromForPeriod(period);

      const ordersCountQuery = $supabase
        .from("orders")
        .select("*", { count: "exact", head: true });

      const productsCountQuery = $supabase
        .from("products")
        .select("*", { count: "exact", head: true });

      const usersCountQuery = $supabase
        .from("users")
        .select("*", { count: "exact", head: true });

      const revenueQuery = $supabase
        .from("orders")
        .select("price, quantity");

      const [ordersRes, productsRes, usersRes, revenueRes] = await Promise.all([
        from ? ordersCountQuery.gte("created_at", from) : ordersCountQuery,
        from ? productsCountQuery.gte("created_at", from) : productsCountQuery,
        from ? usersCountQuery.gte("created_at", from) : usersCountQuery,
        from ? revenueQuery.gte("created_at", from) : revenueQuery,
      ]);

      const revenue = (revenueRes.data ?? []).reduce((sum, order) => {
        const price = Number(order.price ?? 0);
        const quantity = Number(order.quantity ?? 1);
        return sum + (Number.isFinite(price) ? price : 0) * (Number.isFinite(quantity) ? quantity : 1);
      }, 0);

      stats.value = {
        orders: ordersRes.count ?? 0,
        products: productsRes.count ?? 0,
        users: usersRes.count ?? 0,
        revenue,
      };
    } catch {
      error.value = "Failed to load dashboard stats";
    } finally {
      loading.value = false;
    }
  };

  return {
    stats,
    loading,
    error,
    fetchStats,
  };
};
