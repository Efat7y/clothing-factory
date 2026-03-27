<script setup lang="ts">
import { Heart, ShoppingCart, UserRound } from "lucide-vue-next";
import LanguageSwitcher from "~/components/ui/LanguageSwitcher.vue";
import ThemeSwitcher from "~/components/ui/ThemeSwitcher.vue";

const { itemCount, openCart } = useCart();
const { count: wishlistCount } = useWishlist();
const { t, direction, isArabic } = useSiteI18n();
</script>

<template>
  <div :dir="direction" class="min-h-screen flex flex-col bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
    <header
      class="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80"
    >
      <div class="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/"
          class="text-2xl font-extrabold tracking-tight"
        >
          {{ t("brand.name") }}
        </NuxtLink>

        <nav class="hidden md:flex items-center gap-2 text-sm">
          <NuxtLink to="/" class="nav-link icon-link">{{ t("nav.home") }}</NuxtLink>
          <NuxtLink to="/products" class="nav-link icon-link">{{ t("nav.products") }}</NuxtLink>
          <NuxtLink to="/orders" class="nav-link icon-link">{{ t("nav.orders") }}</NuxtLink>
          <NuxtLink to="/about" class="nav-link icon-link">{{ t("nav.about") }}</NuxtLink>
          <NuxtLink to="/contact" class="nav-link icon-link">{{ t("nav.contact") }}</NuxtLink>
        </nav>

        <div class="flex items-center gap-3 sm:gap-4">
          <div class="flex items-center gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>

          <NuxtLink to="/wishlist" class="icon-link relative">
            <Heart :size="25" />
            <span>{{ t("nav.wishlist") }}</span>
            <span
              v-if="wishlistCount > 0"
              class="absolute -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[11px] font-semibold text-white"
              :class="isArabic ? '-left-2' : '-right-2'"
            >
              {{ wishlistCount }}
            </span>
          </NuxtLink>

          <NuxtLink to="/login" class="icon-link">
            <UserRound :size="25" />
            <span>{{ t("nav.signIn") }}</span>
          </NuxtLink>

          <button class="icon-link relative" type="button" @click="openCart">
            <ShoppingCart :size="25" />
            <span>{{ t("nav.cart") }}</span>
            <span
              v-if="itemCount > 0"
              class="absolute -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[11px] font-semibold text-white"
              :class="isArabic ? '-left-2' : '-right-2'"
            >
              {{ itemCount }}
            </span>
          </button>
        </div>
      </div>
    </header>

    <main
      class="flex-1 bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
    >
      <div class="max-w-7xl mx-auto px-6 py-12">
        <slot />
      </div>
    </main>

    <footer class="border-t border-slate-200/70 dark:border-slate-800">
      <div
        class="max-w-7xl mx-auto px-6 py-6
               flex justify-between text-sm text-slate-500 dark:text-slate-400"
      >
        <span>&copy; {{ new Date().getFullYear() }} {{ t("brand.name") }}</span>
        <span>{{ t("footer.copy") }}</span>
      </div>
    </footer>

    <CartSidebar />
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.nav-link {
  @apply rounded-full px-4 py-2 font-medium text-slate-500 transition hover:bg-slate-200/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/8 dark:hover:text-white;
}

.nav-link.router-link-active,
.nav-link.router-link-exact-active {
  @apply bg-blue-600 text-white shadow-lg shadow-blue-500/20;
}

.icon-link {
  @apply flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1 text-sm text-slate-500 transition hover:bg-slate-200/75 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/8 dark:hover:text-blue-300;
}

:deep(.control-icon-button) {
  @apply inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300;
}
</style>
