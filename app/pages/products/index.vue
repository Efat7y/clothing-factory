<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Heart } from "lucide-vue-next";
import { useProducts } from "~/composables/useProducts";

definePageMeta({ layout: "default" });

const route = useRoute();
const router = useRouter();
const { products, loading, error, fetchProducts } = useProducts();
const { has, toggle } = useWishlist();
const { t } = useSiteI18n();

const allowedCategories = ["all", "mens", "youth", "womens", "kids"] as const;
type CategoryKey = typeof allowedCategories[number];

const categoryLabelMap = computed<Record<CategoryKey, string>>(() => ({
  all: t("category.all"),
  mens: t("category.mens"),
  youth: t("category.youth"),
  womens: t("category.womens"),
  kids: t("category.kids"),
}));

const selectedCategory = computed<CategoryKey>(() => {
  const queryValue = String(route.query.category || "all");
  if ((allowedCategories as readonly string[]).includes(queryValue)) {
    return queryValue as CategoryKey;
  }
  return "all";
});

const filteredProducts = computed(() => {
  if (selectedCategory.value === "all") return products.value;
  return products.value.filter((product) => (product.category || "mens") === selectedCategory.value);
});

const coverImage = (product: {
  image?: string | null;
  images?: string[];
}) => {
  if (Array.isArray(product.images) && product.images[0]) return product.images[0];
  return product.image || "";
};

const categoryLabel = (category?: string | null) => {
  const key = (category || "mens") as CategoryKey;
  return categoryLabelMap.value[key] || key;
};

const selectCategory = async (category: CategoryKey) => {
  if (category === "all") {
    await router.replace({ query: {} });
    return;
  }

  await router.replace({
    query: {
      ...route.query,
      category,
    },
  });
};

const toggleWishlist = (product: {
  id: string;
  name: string;
  price: number;
  category?: string | null;
  image?: string | null;
  images?: string[];
}) => {
  toggle({
    id: product.id,
    name: product.name,
    price: product.price,
    category: product.category,
    image: coverImage(product) || null,
  });
};

onMounted(fetchProducts);
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-8 px-6 py-12">
    <div>
      <h1 class="text-3xl font-bold text-white">{{ t("products.title") }}</h1>
      <p class="mt-1 text-slate-400">
        {{ t("products.subtitle") }}
      </p>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="category in allowedCategories"
        :key="category"
        class="rounded-xl border px-4 py-2 text-sm font-medium transition"
        :class="selectedCategory === category ? 'border-blue-500 bg-blue-500/20 text-white' : 'border-slate-700 text-slate-300 hover:border-slate-500'"
        @click="selectCategory(category)"
      >
        {{ categoryLabelMap[category] }}
      </button>
    </div>

    <div
      v-if="loading"
      class="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
    >
      <div
        v-for="i in 8"
        :key="i"
        class="h-64 animate-pulse rounded-2xl bg-slate-800"
      />
    </div>

    <div
      v-else-if="error"
      class="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-red-400"
    >
      {{ error }}
    </div>
    <div
      v-else-if="filteredProducts.length === 0"
      class="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-slate-400"
    >
      {{ t("products.notFound", { category: categoryLabelMap[selectedCategory] }) }}
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
    >
      <NuxtLink
        v-for="product in filteredProducts"
          :key="product.id"
          :to="`/products/${product.id}`"
          class="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-blue-500"
        >
        <button
          class="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-600 bg-slate-950/85 text-slate-300 transition hover:border-red-400 hover:text-red-400"
          :class="has(product.id) ? 'border-red-500 text-red-400' : ''"
          :aria-label="has(product.id) ? t('products.wishlistRemove') : t('products.wishlistAdd')"
          @click.prevent.stop="toggleWishlist(product)"
        >
          <Heart :size="16" :fill="has(product.id) ? 'currentColor' : 'none'" />
        </button>

        <div class="h-44 overflow-hidden bg-slate-800">
          <img
            v-if="coverImage(product)"
            :src="coverImage(product)"
            class="h-full w-full object-cover transition group-hover:scale-105"
          >
          <div
            v-else
            class="flex h-full items-center justify-center text-slate-500"
          >
            {{ t("products.noImage") }}
          </div>
        </div>

        <div class="space-y-2 p-4">
          <h2 class="line-clamp-1 font-semibold text-white">
            {{ product.name }}
          </h2>
          <p class="text-xs text-slate-400">
            {{ categoryLabel(product.category) }}
          </p>
          <p class="text-blue-400">
            EGP {{ product.price }}
          </p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
