import { ref } from "vue";

type HomeProduct = {
  id: string;
  name: string;
  price: number;
  category?: string | null;
  image?: string | null;
  images?: string[];
  sold?: number;
};

type Promotion = {
  id: string;
  title: string;
  subtitle: string;
  discountPercent: number;
  ctaLabel: string;
  ctaLink: string;
  startsAt?: string | null;
  endsAt?: string | null;
};

type Testimonial = {
  id: string;
  customerName: string;
  quote: string;
  rating: number;
};

export const useHomeInsights = () => {
  const topSelling = ref<HomeProduct[]>([]);
  const promotions = ref<Promotion[]>([]);
  const testimonials = ref<Testimonial[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchInsights = async () => {
    loading.value = true;
    error.value = null;

    try {
      const data = await $fetch<{
        topSelling?: HomeProduct[];
        promotions?: Promotion[];
        testimonials?: Testimonial[];
      }>("/api/home/insights");

      topSelling.value = data.topSelling ?? [];
      promotions.value = data.promotions ?? [];
      testimonials.value = data.testimonials ?? [];
    } catch (fetchError: unknown) {
      error.value = fetchError instanceof Error ? fetchError.message : "Failed to load home insights";
      topSelling.value = [];
      promotions.value = [];
      testimonials.value = [];
    } finally {
      loading.value = false;
    }
  };

  return {
    topSelling,
    promotions,
    testimonials,
    loading,
    error,
    fetchInsights,
  };
};
