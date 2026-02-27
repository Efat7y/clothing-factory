import { ref } from "vue";

type Promotion = {
  id: string;
  title: string;
  subtitle?: string | null;
  discount_percent?: number | null;
  cta_label?: string | null;
  cta_link?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active?: boolean;
};

type PromotionInput = {
  title: string;
  subtitle?: string;
  discount_percent?: number;
  cta_label?: string;
  cta_link?: string;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active?: boolean;
};

export const usePromotions = () => {
  const { $supabase } = useNuxtApp();
  const promotions = ref<Promotion[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchPromotions = async () => {
    loading.value = true;
    error.value = null;

    const { data, error: fetchError } = await $supabase
      .from("promotions")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      error.value = fetchError.message;
      promotions.value = [];
    } else {
      promotions.value = (data as Promotion[] | null) ?? [];
    }

    loading.value = false;
  };

  const addPromotion = async (input: PromotionInput) => {
    const payload = {
      title: input.title.trim(),
      subtitle: input.subtitle?.trim() || null,
      discount_percent: Number(input.discount_percent || 0),
      cta_label: input.cta_label?.trim() || "Explore Deals",
      cta_link: input.cta_link?.trim() || "/products",
      starts_at: input.starts_at || null,
      ends_at: input.ends_at || null,
      is_active: input.is_active ?? true,
    };

    const { error: insertError } = await $supabase.from("promotions").insert(payload);
    if (insertError) throw new Error(insertError.message);
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    const { error: updateError } = await $supabase
      .from("promotions")
      .update({ is_active: !isActive })
      .eq("id", id);

    if (updateError) throw new Error(updateError.message);
  };

  const deletePromotion = async (id: string) => {
    const { error: deleteError } = await $supabase
      .from("promotions")
      .delete()
      .eq("id", id);

    if (deleteError) throw new Error(deleteError.message);
    promotions.value = promotions.value.filter((promotion) => promotion.id !== id);
  };

  return {
    promotions,
    loading,
    error,
    fetchPromotions,
    addPromotion,
    toggleActive,
    deletePromotion,
  };
};
