<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  ArrowRight,
  BadgePercent,
  Clock3,
  Heart,
  Package,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  Users,
} from "lucide-vue-next";
import { useProducts } from "~/composables/useProducts";
import { useHomeInsights } from "~/composables/useHomeInsights";
import { useHomeTracking } from "~/composables/useHomeTracking";

definePageMeta({ layout: "default" });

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
const { t } = useSiteI18n();

useSeoMeta({
  title: () => t("home.metaTitle"),
  description: () => t("home.metaDescription"),
  ogTitle: () => t("home.metaTitle"),
  ogDescription: () => t("home.metaDescription"),
});

const now = ref(Date.now());
let timer: ReturnType<typeof setInterval> | null = null;

const categoryLabelMap = computed<Record<string, string>>(() => ({
  mens: t("category.mens"),
  youth: t("category.youth"),
  womens: t("category.womens"),
  kids: t("category.kids"),
}));

const coverImage = (product: Product) => {
  if (Array.isArray(product.images) && product.images[0]) return product.images[0];
  return product.image || "";
};

const categoryLabel = (category?: string | null) => {
  const key = category || "mens";
  return categoryLabelMap.value[key] || key;
};

const recentProducts = computed(() => products.value.slice(0, 6));
const bestSellerProducts = computed(() => {
  if (topSelling.value.length) return topSelling.value as Product[];
  return recentProducts.value;
});
const offerProducts = computed(() => bestSellerProducts.value.slice(0, 3));
const categoryPreview = computed(() => categories.value.slice(0, 4).map((category) => category.label));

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
const socialProofCount = computed(() => testimonials.value.length || 4);
const activeDiscount = computed(() => activePromotion.value?.discountPercent || 20);

const featureHighlights = computed(() => [
  {
    title: t("home.featureDeliveryTitle"),
    description: t("home.featureDeliveryText"),
    icon: Truck,
  },
  {
    title: t("home.featurePaymentTitle"),
    description: t("home.featurePaymentText"),
    icon: ShieldCheck,
  },
  {
    title: t("home.featureReturnsTitle"),
    description: t("home.featureReturnsText"),
    icon: RotateCcw,
  },
]);

const trustPolicies = computed(() => [
  t("home.policySecurePayments"),
  t("home.policyCashOnDelivery"),
  t("home.policyReturns"),
  t("home.policySupport"),
]);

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
      class="relative overflow-hidden rounded-[2rem] border border-slate-800 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.24),_transparent_30%),radial-gradient(circle_at_85%_15%,_rgba(34,211,238,0.18),_transparent_24%),linear-gradient(135deg,_rgba(15,23,42,1)_0%,_rgba(8,15,32,1)_45%,_rgba(2,6,23,1)_100%)] p-6 sm:p-10 md:p-14"
    >
      <div class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
      <div class="pointer-events-none absolute -left-10 bottom-0 h-60 w-60 rounded-full bg-cyan-500/10 blur-3xl" />
      <div class="pointer-events-none absolute inset-y-0 right-[38%] w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />

      <div class="relative grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div class="space-y-6">
          <p class="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">
            <Sparkles :size="14" />
            {{ t("home.badge") }}
          </p>

          <h1 class="max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            {{ t("home.heroTitle") }}
          </h1>

          <p class="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
            {{ t("home.heroText") }}
          </p>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
            <NuxtLink
              to="/products"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
              @click="trackCta('hero_start_shopping')"
            >
              {{ t("home.startShopping") }}
              <ArrowRight :size="16" />
            </NuxtLink>
            <NuxtLink
              to="/register"
              class="inline-flex items-center justify-center rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              @click="trackCta('hero_create_account')"
            >
              {{ t("home.createAccount") }}
            </NuxtLink>
          </div>

          <div class="flex flex-wrap gap-2 pt-1">
            <span
              v-for="label in categoryPreview"
              :key="label"
              class="rounded-full border border-slate-700/80 bg-slate-950/60 px-3 py-1 text-xs font-medium text-slate-300"
            >
              {{ label }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            <div class="stats-chip">
              <p class="text-2xl font-bold text-white">{{ productCount }}+</p>
              <p class="text-xs text-slate-400">{{ t("home.productsLive") }}</p>
            </div>
            <div class="stats-chip">
              <p class="text-2xl font-bold text-white">{{ activeDiscount }}%</p>
              <p class="text-xs text-slate-400">{{ t("home.offerSpotlight") }}</p>
            </div>
            <div class="stats-chip col-span-2 sm:col-span-1">
              <p class="text-2xl font-bold text-white">{{ socialProofCount }}+</p>
              <p class="text-xs text-slate-400">{{ t("home.testimonials") }}</p>
            </div>
          </div>
        </div>

        <div class="relative lg:pl-6">
          <div class="rounded-[1.9rem] border border-slate-800/80 bg-slate-900/75 p-4 shadow-2xl shadow-blue-950/30 backdrop-blur sm:p-5">
            <div class="flex items-center justify-between gap-4 rounded-[1.35rem] border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <p class="text-xs uppercase tracking-[0.22em] text-slate-400">{{ t("home.featuredNow") }}</p>
                <p class="mt-1 text-sm font-semibold text-white">
                  {{ bestSellerProducts[0]?.name || "Your product will appear here" }}
                </p>
              </div>
              <div class="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200">
                {{ t("home.bestSeller") }}
              </div>
            </div>

            <div class="mt-4 overflow-hidden rounded-[1.55rem] border border-slate-800 bg-slate-950/50">
              <img
                v-if="bestSellerProducts[0] && coverImage(bestSellerProducts[0])"
                :src="coverImage(bestSellerProducts[0])"
                :alt="bestSellerProducts[0].name"
                class="h-72 w-full object-cover sm:h-80 lg:h-[22rem]"
              >
              <div v-else class="flex h-80 items-center justify-center rounded-[1.5rem] border border-dashed border-slate-700 text-slate-500">
                Add product images from dashboard
              </div>
            </div>

            <div class="mt-4 grid gap-3 lg:grid-cols-[0.92fr_1.08fr]">
              <div class="rounded-[1.35rem] border border-slate-800 bg-slate-950/75 p-4 sm:p-5">
                <p class="text-xs uppercase tracking-[0.22em] text-slate-500">{{ t("home.price") }}</p>
                <p class="mt-2 text-2xl font-bold text-white">
                  {{ bestSellerProducts[0] ? `EGP ${bestSellerProducts[0].price}` : "EGP 0" }}
                </p>
                <p class="mt-3 text-sm text-slate-400">{{ t("home.bestSeller") }}</p>
              </div>

              <div class="rounded-[1.35rem] border border-slate-800 bg-slate-950/75 p-4 sm:p-5">
                <p class="text-xs uppercase tracking-[0.22em] text-slate-500">{{ t("home.standsOut") }}</p>
                <p class="mt-2 text-sm leading-6 text-slate-300">
                  {{ t("home.standsOutText") }}
                </p>
                <div class="mt-4 flex items-center justify-between gap-3 rounded-[1.05rem] border border-white/8 bg-white/4 px-3 py-3">
                  <div class="flex items-center gap-2 text-slate-300">
                    <Users :size="16" class="text-blue-300" />
                    <span class="text-xs uppercase tracking-[0.2em] text-slate-400">{{ t("home.socialProof") }}</span>
                  </div>
                  <p class="text-sm font-semibold text-white">{{ socialProofCount }} testimonials</p>
                </div>
              </div>
            </div>
          </div>

          <div class="hero-float-card left-0 top-6 hidden lg:flex">
            <Package :size="18" class="text-cyan-300" />
            <div>
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500">{{ t("home.liveCatalog") }}</p>
              <p class="text-sm font-semibold text-white">{{ productCount }} products</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-white sm:text-3xl">{{ t("home.topSelling") }}</h2>
          <p class="text-sm text-slate-400">{{ t("home.topSellingText") }}</p>
        </div>
        <NuxtLink to="/products" class="text-sm font-semibold text-blue-400 transition hover:text-blue-300">
          {{ t("home.viewAll") }}
        </NuxtLink>
      </div>

      <div v-if="loading" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="h-72 animate-pulse rounded-2xl bg-slate-800" />
      </div>
      <p v-else-if="error" class="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
        {{ error }}
      </p>
      <div v-else-if="bestSellerProducts.length === 0" class="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
        {{ t("home.noProducts") }}
      </div>
      <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="product in bestSellerProducts" :key="product.id" class="product-card group">
          <NuxtLink :to="`/products/${product.id}`" class="relative block" @click="trackProductOpen(product.id)">
            <img
              v-if="coverImage(product)"
              :src="coverImage(product)"
              :alt="product.name"
              class="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
            >
            <div v-else class="flex h-44 items-center justify-center bg-slate-800 text-slate-500">
              No image
            </div>
            <div class="absolute inset-x-0 top-0 flex items-center justify-between p-3">
              <span class="rounded-full bg-slate-950/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200">
                {{ categoryLabel(product.category) }}
              </span>
              <span class="rounded-full bg-blue-500/85 px-3 py-1 text-[11px] font-semibold text-white">
                {{ t("home.topPick") }}
              </span>
            </div>
          </NuxtLink>

          <div class="space-y-3 p-4">
            <NuxtLink :to="`/products/${product.id}`" class="line-clamp-1 font-semibold text-white hover:text-blue-300" @click="trackProductOpen(product.id)">
              {{ product.name }}
            </NuxtLink>
            <div class="flex items-center justify-between gap-3">
              <p class="text-lg font-semibold text-blue-400">EGP {{ product.price }}</p>
              <p class="text-xs text-slate-500">{{ t("home.readyToShip") }}</p>
            </div>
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
          <h2 class="text-2xl font-bold text-white sm:text-3xl">{{ t("home.shopByCategory") }}</h2>
          <p class="text-sm text-slate-400">{{ t("home.shopByCategoryText") }}</p>
      </div>

      <div v-if="categories.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="category in categories"
          :key="category.key"
          :to="`/products?category=${category.key}`"
          class="group relative overflow-hidden rounded-[1.75rem] border border-slate-800 bg-slate-900"
          @click="trackCategory(category.key)"
        >
          <img
            v-if="category.image"
            :src="category.image"
            :alt="category.label"
            class="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
          >
          <div v-else class="flex h-64 items-center justify-center text-slate-500">
            No image
          </div>

          <div class="absolute left-4 top-4 rounded-full border border-white/10 bg-slate-950/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200">
            {{ t("home.collection") }}
          </div>

          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent p-5">
            <div class="flex items-end justify-between gap-3">
              <div>
                <p class="text-xl font-semibold text-white">{{ category.label }}</p>
                <p class="text-xs text-slate-300">{{ category.count }} {{ t("nav.products") }}</p>
              </div>
              <span class="translate-y-2 text-sm font-semibold text-cyan-300 transition group-hover:translate-y-0">{{ t("home.browse") }}</span>
            </div>
          </div>
        </NuxtLink>
      </div>
      <div v-else class="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
        {{ t("home.categoriesEmpty") }}
      </div>
    </section>

    <section class="rounded-[2rem] border border-blue-500/30 bg-[linear-gradient(135deg,_rgba(30,64,175,0.22),_rgba(8,47,73,0.3),_rgba(15,23,42,0.95))] p-6 sm:p-10">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div class="space-y-2">
          <p class="inline-flex items-center gap-2 text-sm font-semibold text-blue-200">
            <Clock3 :size="16" />
            {{ activePromotion ? t("home.livePromotion") : t("home.flashSale") }}
          </p>
          <h2 class="text-2xl font-bold text-white sm:text-3xl">
            {{ activePromotion?.title || t("home.limitedOffer") }}
          </h2>
          <p class="max-w-2xl text-slate-200">
            {{ activePromotion?.subtitle || t("home.countdown") }}
            <span v-if="!activePromotion || activePromotion.endsAt" class="font-semibold text-white"> {{ countdown }}</span>
          </p>
        </div>
        <NuxtLink
          :to="activePromotion?.ctaLink || '/products'"
          class="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 font-semibold text-slate-900 transition hover:bg-slate-100"
          @click="trackCta('promotion_cta')"
        >
          {{ activePromotion?.ctaLabel || t("home.exploreDeals") }}
        </NuxtLink>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <article
          v-for="product in offerProducts"
          :key="`offer-${product.id}`"
          class="rounded-2xl border border-white/10 bg-slate-950/45 p-4 backdrop-blur"
        >
          <div class="mb-3 inline-flex items-center gap-2 rounded-full bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-200">
            <BadgePercent :size="13" />
            {{ t("home.limitedOfferBadge") }}
          </div>
          <p class="line-clamp-1 font-semibold text-white">{{ product.name }}</p>
          <p class="mt-2 text-sm text-slate-400">
            <span class="mr-2 line-through">EGP {{ Math.round(product.price * 1.2) }}</span>
            <span class="font-semibold text-cyan-300">EGP {{ product.price }}</span>
          </p>
        </article>
      </div>
    </section>

    <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <article v-for="item in featureHighlights" :key="item.title" class="feature-card">
        <component :is="item.icon" :size="20" class="text-blue-300" />
            <h3 class="text-lg font-semibold text-white">{{ item.title }}</h3>
        <p class="text-sm leading-6 text-slate-400">{{ item.description }}</p>
      </article>
    </section>

    <section class="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div class="rounded-[1.75rem] border border-slate-800 bg-slate-900 p-6">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-2xl font-bold text-white">{{ t("home.customerTestimonials") }}</h2>
            <p class="mt-1 text-sm text-slate-400">{{ t("home.customerTestimonialsText") }}</p>
          </div>
          <div class="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-slate-300">
            {{ t("home.publishedReviews", { count: testimonials.length || 0 }) }}
          </div>
        </div>
        <div v-if="testimonials.length" class="mt-4 space-y-3">
          <article
            v-for="item in testimonials"
            :key="item.id"
            class="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
          >
            <div class="flex items-center gap-1 text-amber-400">
              <Star v-for="star in 5" :key="`${item.id}-${star}`" :size="14" :fill="star <= item.rating ? 'currentColor' : 'none'" />
            </div>
            <p class="mt-3 text-sm leading-7 text-slate-300">
              "{{ item.quote }}"
            </p>
            <p class="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">
              - {{ item.customerName }}
            </p>
          </article>
        </div>
        <div v-else class="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-400">
          {{ t("home.addTestimonials") }}
        </div>
      </div>

      <div class="rounded-[1.75rem] border border-slate-800 bg-slate-900 p-6">
        <h2 class="text-2xl font-bold text-white">{{ t("home.trustPolicies") }}</h2>
        <div class="mt-4 grid grid-cols-1 gap-3">
          <p v-for="policy in trustPolicies" :key="policy" class="policy-chip">{{ policy }}</p>
        </div>
      </div>
    </section>

    <section class="rounded-[2rem] border border-slate-800 bg-[linear-gradient(180deg,_rgba(15,23,42,0.92),_rgba(2,6,23,1))] p-8 text-center sm:p-10">
      <h2 class="text-3xl font-bold text-white">{{ t("home.readyTitle") }}</h2>
      <p class="mx-auto mt-3 max-w-2xl text-slate-400">
        {{ t("home.readyText") }}
      </p>
      <NuxtLink
        to="/register"
        class="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-500"
        @click="trackCta('footer_create_account')"
      >
        {{ t("home.createAccount") }}
      </NuxtLink>
    </section>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.feature-card {
  @apply rounded-[1.5rem] border border-slate-800 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-blue-500;
}

.product-card {
  @apply overflow-hidden rounded-[1.5rem] border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-blue-500;
}

.stats-chip {
  @apply rounded-2xl border border-slate-800 bg-slate-950/70 p-3;
}

.policy-chip {
  @apply rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-300;
}

.hero-float-card {
  @apply absolute items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/85 px-4 py-3 shadow-xl shadow-slate-950/40 backdrop-blur;
}
</style>
