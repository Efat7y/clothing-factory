<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  ArrowRight,
  Clock3,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
} from "lucide-vue-next";
import { useProducts } from "~/composables/useProducts";
import { useHomeInsights } from "~/composables/useHomeInsights";
import { useHomeTracking } from "~/composables/useHomeTracking";

definePageMeta({ layout: "default" });

useSeoMeta({
  title: "MyStore | Premium Collection & Fast Delivery",
  description: "Shop top products, explore categories, and order securely with fast delivery.",
  ogTitle: "MyStore | Premium Collection & Fast Delivery",
  ogDescription: "Discover top picks, limited offers, and secure checkout on MyStore.",
});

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

const { products, loading, error, fetchProducts } = useProducts();
const { topSelling, promotions, testimonials, fetchInsights } = useHomeInsights();
const { track, trackHomeView } = useHomeTracking();
const { addItem, openCart } = useCart();
const { has, toggle } = useWishlist();

const now = ref(Date.now());
let timer: ReturnType<typeof setInterval> | null = null;

const categoryLabelMap: Record<string, string> = {
  mens: "Men",
  youth: "Youth",
  womens: "Women",
  kids: "Kids",
};

const coverImage = (product: Product) => {
  if (Array.isArray(product.images) && product.images[0]) return product.images[0];
  return product.image || "";
};

const categoryLabel = (category?: string | null) => {
  const key = category || "mens";
  return categoryLabelMap[key] || key;
};

const recentProducts = computed(() => products.value.slice(0, 6));
const bestSellerProducts = computed(() => {
  if (topSelling.value.length) return topSelling.value as Product[];
  return recentProducts.value;
});
const offerProducts = computed(() => bestSellerProducts.value.slice(0, 3));

const categories = computed(() => {
  const grouped = new Map<string, { key: string; label: string; count: number; image: string }>();

  for (const product of products.value) {
    const key = product.category || "mens";
    const prev = grouped.get(key);

    if (!prev) {
      grouped.set(key, {
        key,
        label: categoryLabel(key),
        count: 1,
        image: coverImage(product),
      });
      continue;
    }

    prev.count += 1;
    if (!prev.image) prev.image = coverImage(product);
  }

  return Array.from(grouped.values()).slice(0, 4);
});

const activePromotion = computed(() => promotions.value[0] || null);

const offerEndsAt = computed(() => {
  const endsAt = activePromotion.value?.endsAt;
  if (endsAt) {
    const asMs = new Date(endsAt).getTime();
    if (Number.isFinite(asMs)) return asMs;
  }

  const fallback = new Date();
  fallback.setHours(23, 59, 59, 999);
  return fallback.getTime();
});

const countdown = computed(() => {
  const distance = Math.max(0, offerEndsAt.value - now.value);
  const hours = Math.floor(distance / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return `${hh}:${mm}:${ss}`;
});

const productCount = computed(() => products.value.length);

const toggleWishlist = async (product: Product) => {
  const added = toggle({
    id: product.id,
    name: product.name,
    price: product.price,
    category: product.category,
    image: coverImage(product) || null,
  });

  await track("wishlist_toggle", {
    target: "top_products",
    productId: product.id,
    metadata: { added },
  });
};

const addToCart = async (product: Product) => {
  addItem({
    id: product.id,
    name: product.name,
    price: product.price,
    quantity: 1,
    image: coverImage(product) || null,
    category: product.category,
  });
  openCart();

  await track("add_to_cart", {
    target: "top_products",
    productId: product.id,
  });
};

const trackCta = async (target: string) => {
  await track("cta_click", { target });
};

const trackCategory = async (category: string) => {
  await track("category_click", {
    target: "shop_by_category",
    metadata: { category },
  });
};

const trackProductOpen = async (productId: string) => {
  await track("product_open", {
    target: "top_products",
    productId,
  });
};

onMounted(async () => {
  await Promise.all([fetchProducts(), fetchInsights(), trackHomeView()]);

  timer = setInterval(() => {
    now.value = Date.now();
  }, 1000);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>

<template>
  <div class="space-y-16 md:space-y-24">
    <section
      class="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-blue-950/50 to-slate-950 p-6 sm:p-10 md:p-14"
    >
      <div class="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
      <div class="pointer-events-none absolute -left-16 bottom-0 h-52 w-52 rounded-full bg-cyan-500/10 blur-3xl" />

      <div class="relative grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div class="space-y-6">
          <p class="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-blue-200">
            <Sparkles :size="14" />
            New season collection
          </p>

          <h1 class="max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            Build your style with products managed live from your dashboard.
          </h1>

          <p class="max-w-xl text-base text-slate-300 sm:text-lg">
            Every product you add in admin is reflected here instantly. Discover best sellers, flash offers, and smooth checkout.
          </p>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
            <NuxtLink
              to="/products"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
              @click="trackCta('hero_start_shopping')"
            >
              Start Shopping
              <ArrowRight :size="16" />
            </NuxtLink>
            <NuxtLink
              to="/register"
              class="inline-flex items-center justify-center rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              @click="trackCta('hero_create_account')"
            >
              Create Account
            </NuxtLink>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            <div class="stats-chip">
              <p class="text-2xl font-bold text-white">{{ productCount }}+</p>
              <p class="text-xs text-slate-400">Products Live</p>
            </div>
            <div class="stats-chip">
              <p class="text-2xl font-bold text-white">24/7</p>
              <p class="text-xs text-slate-400">Customer Support</p>
            </div>
            <div class="stats-chip col-span-2 sm:col-span-1">
              <p class="text-2xl font-bold text-white">99%</p>
              <p class="text-xs text-slate-400">Secure Checkout</p>
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 backdrop-blur">
          <img
            v-if="bestSellerProducts[0] && coverImage(bestSellerProducts[0])"
            :src="coverImage(bestSellerProducts[0])"
            :alt="bestSellerProducts[0].name"
            class="h-72 w-full rounded-xl object-cover"
          >
          <div v-else class="flex h-72 items-center justify-center rounded-xl border border-dashed border-slate-700 text-slate-500">
            Add product images from dashboard
          </div>

          <div class="mt-4 space-y-2">
            <p class="text-xs uppercase tracking-widest text-slate-400">Best seller</p>
            <p class="line-clamp-1 text-lg font-semibold text-white">
              {{ bestSellerProducts[0]?.name || "Your product will appear here" }}
            </p>
            <p class="text-sm text-slate-400">
              {{ bestSellerProducts[0] ? `EGP ${bestSellerProducts[0].price}` : "Publish products from admin to populate this section." }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-white sm:text-3xl">Top Selling Products</h2>
          <p class="text-sm text-slate-400">Ranked by actual order volume from dashboard data.</p>
        </div>
        <NuxtLink to="/products" class="text-sm font-semibold text-blue-400 transition hover:text-blue-300">
          View all
        </NuxtLink>
      </div>

      <div v-if="loading" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="h-72 animate-pulse rounded-2xl bg-slate-800" />
      </div>
      <p v-else-if="error" class="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
        {{ error }}
      </p>
      <div v-else-if="bestSellerProducts.length === 0" class="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
        No products yet. Add products from dashboard to populate your homepage.
      </div>
      <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="product in bestSellerProducts" :key="product.id" class="product-card">
          <NuxtLink :to="`/products/${product.id}`" class="block" @click="trackProductOpen(product.id)">
            <img
              v-if="coverImage(product)"
              :src="coverImage(product)"
              :alt="product.name"
              class="h-44 w-full object-cover"
            >
            <div v-else class="flex h-44 items-center justify-center bg-slate-800 text-slate-500">
              No image
            </div>
          </NuxtLink>

          <div class="space-y-2 p-4">
            <p class="text-xs uppercase tracking-wider text-slate-400">{{ categoryLabel(product.category) }}</p>
            <NuxtLink :to="`/products/${product.id}`" class="line-clamp-1 font-semibold text-white hover:text-blue-300" @click="trackProductOpen(product.id)">
              {{ product.name }}
            </NuxtLink>
            <p class="text-blue-400">EGP {{ product.price }}</p>
          </div>

          <div class="grid grid-cols-2 gap-2 px-4 pb-4">
            <button
              class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
              @click="addToCart(product)"
            >
              <ShoppingCart :size="15" />
              Add
            </button>
            <button
              class="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              :class="has(product.id) ? 'border-red-500 text-red-300' : ''"
              @click="toggleWishlist(product)"
            >
              <Heart :size="15" :fill="has(product.id) ? 'currentColor' : 'none'" />
              Wishlist
            </button>
          </div>
        </article>
      </div>
    </section>

    <section class="space-y-6">
      <div>
        <h2 class="text-2xl font-bold text-white sm:text-3xl">Shop by Category</h2>
        <p class="text-sm text-slate-400">Category blocks are generated automatically from your product data.</p>
      </div>

      <div v-if="categories.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="category in categories"
          :key="category.key"
          :to="`/products?category=${category.key}`"
          class="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
          @click="trackCategory(category.key)"
        >
          <img
            v-if="category.image"
            :src="category.image"
            :alt="category.label"
            class="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
          >
          <div v-else class="flex h-52 items-center justify-center text-slate-500">
            No image
          </div>

          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent p-4">
            <p class="text-lg font-semibold text-white">{{ category.label }}</p>
            <p class="text-xs text-slate-300">{{ category.count }} products</p>
          </div>
        </NuxtLink>
      </div>
      <div v-else class="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
        Categories will appear after adding products from dashboard.
      </div>
    </section>

    <section class="rounded-3xl border border-blue-500/30 bg-gradient-to-r from-blue-600/20 via-cyan-500/10 to-blue-700/20 p-6 sm:p-10">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div class="space-y-2">
          <p class="inline-flex items-center gap-2 text-sm font-semibold text-blue-200">
            <Clock3 :size="16" />
            {{ activePromotion ? "Live dashboard promotion" : "Flash Sale ends today" }}
          </p>
          <h2 class="text-2xl font-bold text-white sm:text-3xl">
            {{ activePromotion?.title || "Limited-time offer on selected products" }}
          </h2>
          <p class="text-slate-200">
            {{ activePromotion?.subtitle || "Countdown:" }}
            <span v-if="!activePromotion || activePromotion.endsAt" class="font-semibold text-white"> {{ countdown }}</span>
          </p>
        </div>
        <NuxtLink
          :to="activePromotion?.ctaLink || '/products'"
          class="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 font-semibold text-slate-900 transition hover:bg-slate-100"
          @click="trackCta('promotion_cta')"
        >
          {{ activePromotion?.ctaLabel || "Explore Deals" }}
        </NuxtLink>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <article
          v-for="product in offerProducts"
          :key="`offer-${product.id}`"
          class="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
        >
          <p class="line-clamp-1 font-semibold text-white">{{ product.name }}</p>
          <p class="mt-2 text-sm text-slate-400">
            <span class="mr-2 line-through">EGP {{ Math.round(product.price * 1.2) }}</span>
            <span class="font-semibold text-cyan-300">EGP {{ product.price }}</span>
          </p>
        </article>
      </div>
    </section>

    <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <article class="feature-card">
        <Truck :size="20" class="text-blue-300" />
        <h3 class="text-lg font-semibold text-white">Fast Delivery</h3>
        <p class="text-sm text-slate-400">Reliable shipping with clear order tracking.</p>
      </article>

      <article class="feature-card">
        <ShieldCheck :size="20" class="text-blue-300" />
        <h3 class="text-lg font-semibold text-white">Secure Payment</h3>
        <p class="text-sm text-slate-400">Checkout is protected and customer data is handled safely.</p>
      </article>

      <article class="feature-card">
        <RotateCcw :size="20" class="text-blue-300" />
        <h3 class="text-lg font-semibold text-white">Easy Returns</h3>
        <p class="text-sm text-slate-400">Quick support for exchanges and returns when needed.</p>
      </article>
    </section>

    <section class="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div class="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 class="text-2xl font-bold text-white">Customer Testimonials</h2>
        <div v-if="testimonials.length" class="mt-4 space-y-3">
          <article
            v-for="item in testimonials"
            :key="item.id"
            class="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
          >
            <div class="flex items-center gap-1 text-amber-400">
              <Star v-for="star in 5" :key="`${item.id}-${star}`" :size="14" :fill="star <= item.rating ? 'currentColor' : 'none'" />
            </div>
            <p class="mt-2 text-sm text-slate-300">
              "{{ item.quote }}"
            </p>
            <p class="mt-1 text-xs text-slate-500">
              - {{ item.customerName }}
            </p>
          </article>
        </div>
        <div v-else class="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-400">
          Add testimonials from admin dashboard to show social proof here.
        </div>
      </div>

      <div class="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 class="text-2xl font-bold text-white">Trust & Policies</h2>
        <div class="mt-4 grid grid-cols-1 gap-3">
          <p class="policy-chip">Secure card payments</p>
          <p class="policy-chip">Cash on delivery available</p>
          <p class="policy-chip">Returns within 14 days</p>
          <p class="policy-chip">Daily customer support</p>
        </div>
      </div>
    </section>

    <section class="rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center sm:p-10">
      <h2 class="text-3xl font-bold text-white">Ready to upgrade your store experience?</h2>
      <p class="mx-auto mt-3 max-w-2xl text-slate-400">
        Create your account and start shopping from a homepage powered by your live dashboard data.
      </p>
      <NuxtLink
        to="/register"
        class="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-500"
        @click="trackCta('footer_create_account')"
      >
        Create Account
      </NuxtLink>
    </section>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.feature-card {
  @apply rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-blue-500;
}

.product-card {
  @apply overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-blue-500;
}

.stats-chip {
  @apply rounded-xl border border-slate-800 bg-slate-950/70 p-3;
}

.policy-chip {
  @apply rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-300;
}
</style>
