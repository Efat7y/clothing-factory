<script setup lang="ts">
defineProps<{
  title: string;
  value: number | string;
}>();
</script>

<template>
  <div
    class="group admin-stat-card relative overflow-hidden rounded-[1.75rem]
           border p-6 transition-all duration-300
           hover:-translate-y-1
           hover:border-blue-500/60
           hover:shadow-xl hover:shadow-blue-500/20"
  >
    <div
      class="pointer-events-none absolute inset-0 opacity-0
             group-hover:opacity-100 transition
             bg-gradient-to-br from-blue-500/15 via-transparent to-transparent"
    />

    <div class="relative flex items-center justify-between">
      <div>
        <p class="text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {{ title }}
        </p>

        <p class="mt-3 text-4xl font-black leading-none text-slate-950 dark:text-white">
          {{ value }}
        </p>
      </div>

      <div
        class="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-2xl text-blue-500 ring-1 ring-blue-500/15 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/20"
      >
        <slot />
      </div>
    </div>

    <div
      class="absolute bottom-0 left-0 h-[2px] w-full
             bg-gradient-to-r from-blue-500/70 to-cyan-400/70
             opacity-0 group-hover:opacity-100 transition"
    />
  </div>
</template>
