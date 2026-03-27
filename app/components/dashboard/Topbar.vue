<script setup lang="ts">
import { Menu } from "lucide-vue-next";
import LanguageSwitcher from "~/components/ui/LanguageSwitcher.vue";
import ThemeSwitcher from "~/components/ui/ThemeSwitcher.vue";

const { user, logout } = useAuth();
const { t } = useSiteI18n();
const emit = defineEmits<{
  toggleSidebar: [];
}>();

const handleLogout = async () => {
  await logout();
  navigateTo("/login");
};
</script>

<template>
  <header
    class="admin-topbar relative z-40 flex min-h-20 items-center justify-between gap-4 border-b px-5 py-4 sm:px-6 lg:px-8"
  >
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-700 transition hover:border-blue-400 hover:text-blue-600 md:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300"
        :aria-label="t('admin.openSidebar')"
        :title="t('admin.openSidebar')"
        @click="emit('toggleSidebar')"
      >
        <Menu :size="18" />
      </button>

      <div>
        <h2 class="text-lg font-semibold tracking-wide text-slate-950 dark:text-white">
          {{ t("admin.topbarTitle") }}
        </h2>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {{ user?.email }}
        </p>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <ThemeSwitcher />
      <LanguageSwitcher />

      <button
        class="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 active:scale-95 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20"
        @click="handleLogout"
      >
        {{ t("admin.logout") }}
      </button>
    </div>
  </header>
</template>

<style scoped>
@reference "tailwindcss";

:deep(.control-icon-button) {
  @apply inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300;
}
</style>
