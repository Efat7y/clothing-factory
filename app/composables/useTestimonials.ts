import { ref } from "vue";

type Testimonial = {
  id: string;
  customer_name: string;
  quote: string;
  rating: number;
  is_published: boolean;
};

type TestimonialInput = {
  customer_name: string;
  quote: string;
  rating: number;
  is_published?: boolean;
};

export const useTestimonials = () => {
  const { $supabase } = useNuxtApp();
  const testimonials = ref<Testimonial[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchTestimonials = async () => {
    loading.value = true;
    error.value = null;

    const { data, error: fetchError } = await $supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      error.value = fetchError.message;
      testimonials.value = [];
    } else {
      testimonials.value = (data as Testimonial[] | null) ?? [];
    }

    loading.value = false;
  };

  const addTestimonial = async (input: TestimonialInput) => {
    const payload = {
      customer_name: input.customer_name.trim(),
      quote: input.quote.trim(),
      rating: Math.max(1, Math.min(5, Number(input.rating || 5))),
      is_published: input.is_published ?? true,
    };

    const { error: insertError } = await $supabase.from("testimonials").insert(payload);
    if (insertError) throw new Error(insertError.message);
  };

  const togglePublished = async (id: string, isPublished: boolean) => {
    const { error: updateError } = await $supabase
      .from("testimonials")
      .update({ is_published: !isPublished })
      .eq("id", id);

    if (updateError) throw new Error(updateError.message);
  };

  const deleteTestimonial = async (id: string) => {
    const { error: deleteError } = await $supabase
      .from("testimonials")
      .delete()
      .eq("id", id);

    if (deleteError) throw new Error(deleteError.message);
    testimonials.value = testimonials.value.filter((testimonial) => testimonial.id !== id);
  };

  return {
    testimonials,
    loading,
    error,
    fetchTestimonials,
    addTestimonial,
    togglePublished,
    deleteTestimonial,
  };
};
