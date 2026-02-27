type ProductRow = {
  id: string | number;
  name?: string | null;
  price?: number | string | null;
  category?: string | null;
  image?: string | null;
  images?: string[] | null;
};

type OrderRow = {
  product_id?: string | number | null;
  quantity?: number | string | null;
  status?: string | null;
};

type PromotionRow = {
  id?: string;
  title?: string | null;
  subtitle?: string | null;
  discount_percent?: number | string | null;
  cta_label?: string | null;
  cta_link?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active?: boolean | null;
  created_at?: string | null;
};

type TestimonialRow = {
  id?: string;
  customer_name?: string | null;
  quote?: string | null;
  rating?: number | string | null;
  is_published?: boolean | null;
  created_at?: string | null;
};

const isPromotionInWindow = (promotion: PromotionRow, nowMs: number) => {
  if (!promotion.is_active) return false;

  const startsAtMs = promotion.starts_at ? new Date(promotion.starts_at).getTime() : NaN;
  const endsAtMs = promotion.ends_at ? new Date(promotion.ends_at).getTime() : NaN;

  const startsOk = Number.isNaN(startsAtMs) || startsAtMs <= nowMs;
  const endsOk = Number.isNaN(endsAtMs) || endsAtMs >= nowMs;

  return startsOk && endsOk;
};

const safeSelect = async <T>(query: PromiseLike<{ data: T[] | null; error: { code?: string; message: string } | null }>) => {
  const { data, error } = await query;
  if (!error) return data ?? [];

  // Gracefully handle missing tables so homepage still works before migrations are applied.
  if (error.code === "42P01") return [];

  throw createError({
    statusCode: 500,
    statusMessage: error.message,
  });
};

export default defineEventHandler(async () => {
  const supabase = getServerSupabaseClientStrict();
  const nowMs = Date.now();

  const orders = await safeSelect<OrderRow>(
    supabase
      .from("orders")
      .select("product_id, quantity, status")
      .neq("status", "cancelled"),
  );

  const soldByProduct = new Map<string, number>();
  for (const order of orders) {
    const productId = String(order.product_id || "").trim();
    if (!productId) continue;

    const qty = Math.max(1, Number(order.quantity || 1));
    soldByProduct.set(productId, (soldByProduct.get(productId) || 0) + (Number.isFinite(qty) ? qty : 1));
  }

  const products = await safeSelect<ProductRow>(
    supabase
      .from("products")
      .select("id, name, price, category, image, images"),
  );

  const topSelling = products
    .map((product) => {
      const id = String(product.id);
      return {
        id,
        name: product.name || "Product",
        price: Number(product.price || 0),
        category: product.category || "mens",
        image: product.image || null,
        images: Array.isArray(product.images) ? product.images : [],
        sold: soldByProduct.get(id) || 0,
      };
    })
    .sort((a, b) => {
      if (b.sold !== a.sold) return b.sold - a.sold;
      return b.price - a.price;
    })
    .slice(0, 6);

  const promotionsRaw = await safeSelect<PromotionRow>(
    supabase
      .from("promotions")
      .select("id, title, subtitle, discount_percent, cta_label, cta_link, starts_at, ends_at, is_active, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  );

  const promotions = promotionsRaw
    .filter((promotion) => isPromotionInWindow(promotion, nowMs))
    .slice(0, 3)
    .map((promotion) => ({
      id: String(promotion.id || ""),
      title: promotion.title || "Limited offer",
      subtitle: promotion.subtitle || "Grab your deal before it ends.",
      discountPercent: Number(promotion.discount_percent || 0),
      ctaLabel: promotion.cta_label || "Explore Deals",
      ctaLink: promotion.cta_link || "/products",
      startsAt: promotion.starts_at || null,
      endsAt: promotion.ends_at || null,
    }));

  const testimonialsRaw = await safeSelect<TestimonialRow>(
    supabase
      .from("testimonials")
      .select("id, customer_name, quote, rating, is_published, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  );

  const testimonials = testimonialsRaw
    .filter((testimonial) => testimonial.is_published)
    .slice(0, 4)
    .map((testimonial) => ({
      id: String(testimonial.id || ""),
      customerName: testimonial.customer_name || "Customer",
      quote: testimonial.quote || "",
      rating: Math.min(5, Math.max(1, Number(testimonial.rating || 5))),
    }));

  return {
    topSelling,
    promotions,
    testimonials,
  };
});
