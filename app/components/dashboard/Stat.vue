<script setup lang="ts">
defineProps<{
  title: string;
  value: number | string;
}>();
</script>

<template>
  <div
    class="group relative overflow-hidden rounded-2xl
           border border-slate-800
           bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800
           p-6 transition-all duration-300
           hover:-translate-y-1
           hover:border-blue-500/60
           hover:shadow-xl hover:shadow-blue-500/20"
  >
    <!-- Glow -->
    <div
      class="pointer-events-none absolute inset-0 opacity-0
             group-hover:opacity-100 transition
             bg-gradient-to-br from-blue-500/15 via-transparent to-transparent"
    />

    <div class="relative flex items-center justify-between">
      <!-- Text -->
      <div>
        <p class="text-xs uppercase tracking-widest text-slate-400">
          {{ title }}
        </p>

        <p class="mt-2 text-4xl font-black text-white leading-none">
          {{ value }}
        </p>
      </div>

      <!-- Icon -->
      <div
        class="flex h-14 w-14 items-center justify-center
               rounded-xl bg-blue-500/15
               text-2xl text-blue-400
               ring-1 ring-blue-500/20"
      >
        <slot />
      </div>
    </div>

    <!-- Bottom Accent -->
    <div
      class="absolute bottom-0 left-0 h-[2px] w-full
             bg-gradient-to-r from-blue-500/70 to-cyan-400/70
             opacity-0 group-hover:opacity-100 transition"
    />
  </div>
</template>
