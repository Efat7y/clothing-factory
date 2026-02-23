<script setup lang="ts">
definePageMeta({ layout: "default" });
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-4 rounded-3xl border border-slate-800 bg-slate-900/70 p-10 text-center">
    <h1 class="text-3xl font-extrabold text-white">Wishlist</h1>
    <p class="text-slate-400">
      Save your favorite products here.
    </p>
    <NuxtLink
      to="/products"
      class="inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
    >
      Browse Products
    </NuxtLink>
  </section>
</template>
