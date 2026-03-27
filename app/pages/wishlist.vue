<script setup lang="ts">
import { Trash2 } from "lucide-vue-next";

definePageMeta({ layout: "default" });

const { items, count, remove, clear } = useWishlist();
const { t } = useSiteI18n();

const removeItem = (id: string) => {
  remove(id);
};
</script>

<template>
  <section class="mx-auto max-w-6xl space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-extrabold text-slate-950 dark:text-white">
          {{ t("wishlist.title") }} <span class="text-blue-400">({{ count }})</span>
        </h1>
        <p class="mt-1 text-slate-500 dark:text-slate-400">
          {{ t("wishlist.saved") }}
        </p>
      </div>

      <button
        v-if="items.length"
        class="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
        @click="clear"
      >
        {{ t("wishlist.clear") }}
      </button>
    </div>

    <div
      v-if="!items.length"
      class="site-section rounded-2xl border p-10 text-center"
    >
      <p class="text-slate-500 dark:text-slate-400">
        {{ t("wishlist.empty") }}
      </p>
      <NuxtLink
        to="/products"
        class="mt-5 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
      >
        {{ t("wishlist.browse") }}
      </NuxtLink>
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      <article
        v-for="item in items"
        :key="item.id"
        class="site-section overflow-hidden rounded-2xl border"
      >
        <NuxtLink :to="`/products/${item.id}`" class="block">
          <div class="h-48 bg-slate-100 dark:bg-slate-800">
            <img
              v-if="item.image"
              :src="item.image"
              class="h-full w-full object-cover"
            >
            <div
              v-else
              class="flex h-full items-center justify-center text-sm text-slate-500"
            >
              {{ t("products.noImage") }}
            </div>
          </div>
        </NuxtLink>

        <div class="space-y-3 p-4">
          <NuxtLink :to="`/products/${item.id}`" class="block">
            <h2 class="line-clamp-1 text-lg font-semibold text-slate-950 dark:text-white">
              {{ item.name }}
            </h2>
          </NuxtLink>

          <p class="text-sm text-slate-500 dark:text-slate-400">
            {{ item.category || t("wishlist.productFallback") }}
          </p>

          <div class="flex items-center justify-between gap-3">
            <p class="font-semibold text-blue-400">
              EGP {{ item.price }}
            </p>

            <button
              class="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/20"
              @click="removeItem(item.id)"
            >
              <Trash2 :size="14" />
              {{ t("cart.remove") }}
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
