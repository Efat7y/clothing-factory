import { ref } from "vue";

type AdminEntity = {
  id: string;
  [key: string]: unknown;
};

export const useAdmin = () => {
  const { $supabase } = useNuxtApp();

  const orders = ref<AdminEntity[]>([]);
  const products = ref<AdminEntity[]>([]);

  const fetchOrders = async () => {
    const { data } = await $supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    orders.value = (data as AdminEntity[] | null) ?? [];
  };

  const fetchProducts = async () => {
    const { data } = await $supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    products.value = (data as AdminEntity[] | null) ?? [];
  };

  const addProduct = async (product: Omit<AdminEntity, "id">) => {
    await $supabase.from("products").insert(product);
    await fetchProducts();
  };

  const deleteProduct = async (id: string) => {
    await $supabase.from("products").delete().eq("id", id);
    products.value = products.value.filter((product) => product.id !== id);
  };

  return {
    orders,
    products,
    fetchOrders,
    fetchProducts,
    addProduct,
    deleteProduct,
  };
};
