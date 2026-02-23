<script setup lang="ts">
import { Heart, ShoppingCart, UserRound } from "lucide-vue-next";

const { itemCount, openCart } = useCart();
const { count: wishlistCount } = useWishlist();
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-950 text-white">
    <header
      class="sticky top-0 z-50 border-b border-slate-800
             bg-slate-950/80 backdrop-blur"
    >
      <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <NuxtLink
          to="/"
          class="text-2xl font-extrabold tracking-tight"
        >
          MyStore
        </NuxtLink>

        <nav class="hidden md:flex items-center gap-6 text-sm">
          <NuxtLink to="/" class="nav-link">Home</NuxtLink>
          <NuxtLink to="/products" class="nav-link">Products</NuxtLink>
          <NuxtLink to="/orders" class="nav-link">Orders</NuxtLink>
          <NuxtLink to="/about" class="nav-link">About</NuxtLink>
          <NuxtLink to="/contact" class="nav-link">Contact</NuxtLink>
        </nav>

        <div class="flex items-center gap-6">
          <NuxtLink to="/wishlist" class="icon-link relative">
            <Heart :size="25" />
            <span>Wishlist</span>
            <span
              v-if="wishlistCount > 0"
              class="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[11px] font-semibold text-white"
            >
              {{ wishlistCount }}
            </span>
          </NuxtLink>

          <NuxtLink to="/login" class="icon-link">
            <UserRound :size="25" />
            <span>Sign In</span>
          </NuxtLink>

          <button class="icon-link relative" type="button" @click="openCart">
            <ShoppingCart :size="25" />
            <span>Cart</span>
            <span
              v-if="itemCount > 0"
              class="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[11px] font-semibold text-white"
            >
              {{ itemCount }}
            </span>
          </button>
        </div>
      </div>
    </header>

    <main
      class="flex-1 bg-gradient-to-br
             from-slate-950 via-slate-900 to-slate-950"
    >
      <div class="max-w-7xl mx-auto px-6 py-12">
        <slot />
      </div>
    </main>

    <footer class="border-t border-slate-800">
      <div
        class="max-w-7xl mx-auto px-6 py-6
               text-sm text-slate-400 flex justify-between"
      >
        <span>&copy; {{ new Date().getFullYear() }} MyStore</span>
        <span>Built with love &amp; Nuxt</span>
      </div>
    </footer>

    <CartSidebar />
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.nav-link {
  @apply text-slate-300 hover:text-white transition;
}

.icon-link {
  @apply flex flex-col items-center justify-center gap-1 text-slate-300 transition hover:text-blue-400 text-sm;
}
</style>
