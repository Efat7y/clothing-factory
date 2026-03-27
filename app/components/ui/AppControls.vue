<script setup lang="ts">
import { ref } from "vue";
import { Settings2 } from "lucide-vue-next";
import LanguageSwitcher from "~/components/ui/LanguageSwitcher.vue";
import ThemeSwitcher from "~/components/ui/ThemeSwitcher.vue";

const { isArabic } = useSiteI18n();
const isOpen = ref(false);

const toggleControls = () => {
  isOpen.value = !isOpen.value;
};

const closeControls = () => {
  isOpen.value = false;
};
</script>

<template>
  <div
    class="fixed top-4 z-[200]"
    :class="isArabic ? 'left-4' : 'right-4'"
  >
    <div class="relative flex flex-col items-end gap-2">
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="translate-y-2 opacity-0"
      >
        <div
          v-if="isOpen"
          class="flex items-center gap-2 rounded-[1.25rem] border border-slate-200/80 bg-white/90 p-2 shadow-xl shadow-slate-300/30 backdrop-blur dark:border-slate-700/80 dark:bg-slate-950/85 dark:shadow-slate-950/40"
        >
          <ThemeSwitcher @click="closeControls" />
          <LanguageSwitcher @click="closeControls" />
        </div>
      </transition>

      <button
        type="button"
        class="control-icon-button shadow-lg shadow-slate-300/30 dark:shadow-slate-950/40"
        :aria-expanded="isOpen"
        aria-label="Open appearance settings"
        title="Appearance settings"
        @click="toggleControls"
      >
        <Settings2 :size="18" />
      </button>
    </div>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

:deep(.control-icon-button) {
  @apply inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/92 text-slate-700 transition hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700/80 dark:bg-slate-950/88 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300;
}
</style>
