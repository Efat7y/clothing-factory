import type { H3Event } from "h3";

type PromotionSeed = {
  title: string;
  subtitle: string;
  discount_percent: number;
  cta_label: string;
  cta_link: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
};

type TestimonialSeed = {
  customer_name: string;
  quote: string;
  rating: number;
  is_published: boolean;
};

const assertAdmin = (event: H3Event) => {
  const token = getCookie(event, "token");
  const config = useRuntimeConfig();
  const adminEmail = String(config.adminEmail || "admin@site.com").trim().toLowerCase();
  const normalizedToken = String(token || "").trim().toLowerCase();

  if (!normalizedToken || normalizedToken !== adminEmail) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }
};

export default defineEventHandler(async (event) => {
  assertAdmin(event);

  const supabase = getServerSupabaseClientStrict();
  const now = new Date();
  const inTwoDays = new Date(now);
  inTwoDays.setDate(now.getDate() + 2);

  const promotionsSeed: PromotionSeed[] = [
    {
      title: "Weekend Flash Sale",
      subtitle: "Up to 20% off selected best sellers.",
      discount_percent: 20,
      cta_label: "Shop Flash Deals",
      cta_link: "/products",
      starts_at: now.toISOString(),
      ends_at: inTwoDays.toISOString(),
      is_active: true,
    },
    {
      title: "Free Shipping Bundle",
      subtitle: "Orders above EGP 1500 get free shipping.",
      discount_percent: 10,
      cta_label: "Explore Bundles",
      cta_link: "/products",
      starts_at: now.toISOString(),
      ends_at: inTwoDays.toISOString(),
      is_active: true,
    },
  ];

  const testimonialsSeed: TestimonialSeed[] = [
    {
      customer_name: "Omar Ali",
      quote: "Great quality and very fast delivery. Will order again.",
      rating: 5,
      is_published: true,
    },
    {
      customer_name: "Nour Ahmed",
      quote: "Sizes were accurate and checkout was smooth.",
      rating: 5,
      is_published: true,
    },
    {
      customer_name: "Mariam Saad",
      quote: "Support team helped me quickly with my order update.",
      rating: 4,
      is_published: true,
    },
  ];

  const [{ count: promotionsCount, error: promotionsCountError }, { count: testimonialsCount, error: testimonialsCountError }] = await Promise.all([
    supabase.from("promotions").select("*", { count: "exact", head: true }),
    supabase.from("testimonials").select("*", { count: "exact", head: true }),
  ]);

  if (promotionsCountError) {
    throw createError({ statusCode: 500, statusMessage: promotionsCountError.message });
  }
  if (testimonialsCountError) {
    throw createError({ statusCode: 500, statusMessage: testimonialsCountError.message });
  }

  let insertedPromotions = 0;
  let insertedTestimonials = 0;

  if ((promotionsCount || 0) === 0) {
    const { error } = await supabase.from("promotions").insert(promotionsSeed);
    if (error) {
      throw createError({ statusCode: 500, statusMessage: error.message });
    }
    insertedPromotions = promotionsSeed.length;
  }

  if ((testimonialsCount || 0) === 0) {
    const { error } = await supabase.from("testimonials").insert(testimonialsSeed);
    if (error) {
      throw createError({ statusCode: 500, statusMessage: error.message });
    }
    insertedTestimonials = testimonialsSeed.length;
  }

  return {
    success: true,
    insertedPromotions,
    insertedTestimonials,
    skippedPromotions: (promotionsCount || 0) > 0,
    skippedTestimonials: (testimonialsCount || 0) > 0,
  };
});
