import { ref } from "vue";

type OrderEntity = {
  id: string;
  [key: string]: unknown;
};

export const useOrders = () => {
  const { $supabase } = useNuxtApp();

  const orders = ref<OrderEntity[]>([]);
  const loading = ref(false);

  const fetchOrders = async () => {
    loading.value = true;

    const { data } = await $supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    orders.value = (data as OrderEntity[] | null) ?? [];

    loading.value = false;
  };

  const deleteOrder = async (id: string) => {
    await $supabase.from("orders").delete().eq("id", id);
    orders.value = orders.value.filter((order) => order.id !== id);
  };

  return {
    orders,
    loading,
    fetchOrders,
    deleteOrder,
  };
};
