export const useProducts = () => {
  const { $supabase } = useNuxtApp();

  type Product = {
    id: string;
    name: string;
    price: number;
    category?: string | null;
    image?: string | null;
    images?: string[];
    description?: string | null;
    sizes?: string[];
  };
  type ProductInput = {
    name: string;
    price: number;
    category?: string;
    image?: string;
    images?: string[];
    description?: string;
    sizes?: string[];
  };

  const products = ref<Product[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchProducts = async () => {
    loading.value = true;
    error.value = null;

    const { data, error: fetchError } = await $supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      // Fallback in case created_at is missing or not sortable in current schema.
      const { data: fallbackData, error: fallbackError } = await $supabase
        .from("products")
        .select("*");

      if (fallbackError) {
        error.value = fallbackError.message;
      } else {
        products.value = ((fallbackData as Product[] | null) ?? []).reverse();
      }
    } else {
      products.value = (data as Product[] | null) ?? [];
    }

    loading.value = false;
  };

  const addProduct = async (data: ProductInput) => {
    const name = data.name.trim();
    const price = Number(data.price);
    const category = data.category || "mens";
    const images = Array.isArray(data.images) ? data.images : [];
    const image = data.image ?? images[0] ?? null;
    const description = data.description?.trim() || null;
    const sizes = Array.isArray(data.sizes) ? data.sizes : [];

    const payloads: Record<string, unknown>[] = [
      { name, price, category, image, images, description, sizes },
      { name, price, category, image, images, description },
      { name, price, category, image, images },
      { name, price, category, image, description },
      { name, price, category, image },
      { name, price, category },
      { name, price },
    ];

    let lastError: Error | null = null;

    for (const payload of payloads) {
      const { data: inserted, error: insertError } = await $supabase
        .from("products")
        .insert(payload)
        .select("*")
        .single();

      if (!insertError) {
        if (inserted) {
          products.value = [inserted as Product, ...products.value];
        } else {
          await fetchProducts();
        }
        lastError = null;
        break;
      }
      lastError = insertError;
    }

    if (lastError) {
      throw new Error(`Add product failed: ${lastError.message}`);
    }
  };

  const deleteProduct = async (id: string) => {
    await $supabase.from("products").delete().eq("id", id);
    products.value = products.value.filter(p => p.id !== id);
  };

  return {
    products,
    loading,
    error,
    fetchProducts,
    addProduct,
    deleteProduct,
  };
};
