<script setup lang="ts">
import { onMounted } from "vue";
import { useProducts } from "~/composables/useProducts";

definePageMeta({ layout: "default" });

const { products, loading, error, fetchProducts } = useProducts();
const categoryLabelMap: Record<string, string> = {
  mens: "رجالي",
  youth: "شبابي",
  womens: "بناتي",
  kids: "أطفالي",
};

const coverImage = (product: {
  image?: string | null;
  images?: string[];
}) => {
  if (Array.isArray(product.images) && product.images[0]) return product.images[0];
  return product.image || "";
};

const categoryLabel = (category?: string | null) => {
  const key = category || "mens";
  return categoryLabelMap[key] || key;
};

onMounted(fetchProducts);
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-8 px-6 py-12">
    <div>
      <h1 class="text-3xl font-bold text-white">Products</h1>
      <p class="mt-1 text-slate-400">
        Browse all available products
      </p>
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
      v-else-if="products.length === 0"
      class="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-slate-400"
    >
      No products found.
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
    >
      <NuxtLink
        v-for="product in products"
        :key="product.id"
        :to="`/products/${product.id}`"
        class="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-blue-500"
      >
        <div class="h-44 overflow-hidden bg-slate-800">
          <img
            v-if="coverImage(product)"
            :src="coverImage(product)"
            class="h-full w-full object-cover transition group-hover:scale-105"
          >
          <div
            v-else
            class="flex h-full items-center justify-center text-5xl text-slate-600"
          >
            📦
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
