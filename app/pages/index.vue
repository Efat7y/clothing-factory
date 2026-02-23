<script setup lang="ts">
definePageMeta({
  layout: "default",
});
</script>

<template>
  <div class="space-y-24">
    <!-- Hero -->
    <section class="text-center space-y-6">
      <h1
        class="text-4xl md:text-6xl font-extrabold tracking-tight"
      >
        Welcome to <span class="text-blue-500">MyStore</span> 🛒
      </h1>

      <p class="text-slate-400 max-w-2xl mx-auto text-lg">
        Discover amazing products, great prices, and a smooth shopping experience.
      </p>

      <div class="flex justify-center gap-4">
        <NuxtLink
          to="/products"
          class="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 transition"
        >
          Browse Products
        </NuxtLink>

        <NuxtLink
          to="/login"
          class="px-6 py-3 rounded-xl border border-slate-700 hover:bg-slate-800 transition"
        >
          Login
        </NuxtLink>
      </div>
    </section>

    <!-- Features -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="feature-card">
        <div class="text-3xl">🚀</div>
        <h3 class="text-xl font-semibold">Fast Experience</h3>
        <p class="text-slate-400">
          Optimized performance with modern tech.
        </p>
      </div>

      <div class="feature-card">
        <div class="text-3xl">🔒</div>
        <h3 class="text-xl font-semibold">Secure Payments</h3>
        <p class="text-slate-400">
          Your data and payments are safe with us.
        </p>
      </div>

      <div class="feature-card">
        <div class="text-3xl">💎</div>
        <h3 class="text-xl font-semibold">Premium Products</h3>
        <p class="text-slate-400">
          Carefully selected items just for you.
        </p>
      </div>
    </section>

    <!-- CTA -->
    <section
      class="rounded-3xl bg-gradient-to-r
             from-blue-600 to-blue-500
             p-10 text-center space-y-4"
    >
      <h2 class="text-3xl font-bold">
        Ready to start shopping?
      </h2>
      <p class="text-blue-100">
        Join now and explore our products.
      </p>

      <NuxtLink
        to="/register"
        class="inline-block px-8 py-3 rounded-xl
               bg-white text-slate-900 font-semibold
               hover:bg-slate-100 transition"
      >
        Create Account
      </NuxtLink>
    </section>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.feature-card {
  @apply rounded-2xl border border-slate-800
         bg-slate-900 p-6 space-y-3
         hover:scale-[1.02] transition;
}
</style>
