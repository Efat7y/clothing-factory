<script setup lang="ts">
defineProps<{
  title: string;
  value: number;
}>();
</script>

<template>
  <div
    class="group relative overflow-hidden rounded-2xl
           bg-gradient-to-br from-slate-900 to-slate-800
           border border-slate-700 p-6
           transition-all duration-300
           hover:-translate-y-1 hover:border-blue-500
           hover:shadow-xl hover:shadow-blue-500/20"
  >
    <div
      class="absolute inset-0 opacity-0 group-hover:opacity-100
             transition bg-gradient-to-br
             from-blue-500/10 to-transparent"
    />

    <div class="relative">
      <p class="text-sm uppercase tracking-widest text-slate-400">
        {{ title }}
      </p>

      <p class="mt-2 text-4xl font-black text-white">
        {{ value }}
      </p>
    </div>
  </div>
</template>
