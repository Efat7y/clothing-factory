<script setup lang="ts">
import { computed, ref } from "vue";
import Sidebar from "~/components/dashboard/Sidebar.vue";
import Topbar from "~/components/dashboard/Topbar.vue";

const { t, direction } = useSiteI18n();
const sidebarOpen = ref(false);

const sidebarStateClass = computed(() => {
  if (sidebarOpen.value) {
    return "translate-x-0";
  }

  return direction.value === "rtl" ? "translate-x-full" : "-translate-x-full";
});

const closeSidebar = () => {
  sidebarOpen.value = false;
};

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};
</script>

<template>
  <div
    :dir="direction"
    class="admin-shell min-h-screen md:grid md:grid-cols-[18rem_minmax(0,1fr)]"
  >
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-sm md:hidden"
      @click="closeSidebar"
    />

    <aside
      :class="[
        'admin-sidebar fixed inset-y-0 start-0 z-50 flex w-[18rem] max-w-[85vw] flex-col border-e px-0 py-6 transition-transform duration-300 md:static md:min-h-screen md:w-auto md:max-w-none md:translate-x-0 md:border-e-0 md:border-b-0 md:border-s md:px-0 md:py-8',
        sidebarStateClass,
      ]"
    >
      <div class="mb-8 px-4 md:px-0">
        <div class="mb-5 flex md:hidden">
          <button
            class="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            :aria-label="t('admin.closeSidebar')"
            :title="t('admin.closeSidebar')"
            @click="closeSidebar"
          >
            <span class="text-xl leading-none">×</span>
          </button>
        </div>
        <h2 class="text-center text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">{{ t("admin.title") }}</h2>
        <p class="text-center text-sm text-slate-500 dark:text-slate-400">{{ t("admin.subtitle") }}</p>
      </div>

      <Sidebar @navigate="closeSidebar" />
    </aside>

    <div class="flex min-w-0 flex-col">
      <Topbar @toggle-sidebar="toggleSidebar" />

      <main
        class="admin-main flex-1 overflow-y-auto p-5 sm:p-6 lg:p-8"
      >
        <slot />
      </main>
    </div>
  </div>
</template>
