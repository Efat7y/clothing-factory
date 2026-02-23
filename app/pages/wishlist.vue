<script setup lang="ts">
import { Trash2 } from "lucide-vue-next";

definePageMeta({ layout: "default" });

const { items, count, remove, clear } = useWishlist();

const removeItem = (id: string) => {
  remove(id);
};
</script>

<template>
  <section class="mx-auto max-w-6xl space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-extrabold text-white">
          Wishlist <span class="text-blue-400">({{ count }})</span>
        </h1>
        <p class="mt-1 text-slate-400">
          Your saved products in one place.
        </p>
      </div>

      <button
        v-if="items.length"
        class="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-900"
        @click="clear"
      >
        Clear all
      </button>
    </div>

    <div
      v-if="!items.length"
      class="rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center"
    >
      <p class="text-slate-400">
        No products in your wishlist yet.
      </p>
      <NuxtLink
        to="/products"
        class="mt-5 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
      >
        Browse Products
      </NuxtLink>
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      <article
        v-for="item in items"
        :key="item.id"
        class="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
      >
        <NuxtLink :to="`/products/${item.id}`" class="block">
          <div class="h-48 bg-slate-800">
            <img
              v-if="item.image"
              :src="item.image"
              class="h-full w-full object-cover"
            >
            <div
              v-else
              class="flex h-full items-center justify-center text-sm text-slate-500"
            >
              No image
            </div>
          </div>
        </NuxtLink>

        <div class="space-y-3 p-4">
          <NuxtLink :to="`/products/${item.id}`" class="block">
            <h2 class="line-clamp-1 text-lg font-semibold text-white">
              {{ item.name }}
            </h2>
          </NuxtLink>

          <p class="text-sm text-slate-400">
            {{ item.category || "Product" }}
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
              Remove
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
