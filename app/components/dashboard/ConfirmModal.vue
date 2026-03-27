<script setup lang="ts">
const { t } = useSiteI18n();

defineProps<{
  title: string;
  message: string;
}>();

defineEmits(["cancel", "confirm"]);
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
    <div class="site-section w-full max-w-sm space-y-4 rounded-2xl border p-6">
      <h3 class="text-xl font-bold text-slate-950 dark:text-white">{{ title }}</h3>
      <p class="text-slate-500 dark:text-slate-400">{{ message }}</p>

      <div class="flex justify-end gap-3">
        <button
          class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          @click="$emit('cancel')"
        >
          {{ t("admin.cancel") }}
        </button>

        <button
          class="rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700"
          @click="$emit('confirm')"
        >
          {{ t("admin.delete") }}
        </button>
      </div>
    </div>
  </div>
</template>
