<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
}>();
</script>

<template>
  <div class="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-xl text-slate-300">
      <slot name="icon" />
    </div>
    <h3 class="mt-4 text-xl font-semibold text-white">
      {{ title }}
    </h3>
    <p v-if="description" class="mt-2 text-sm text-slate-400">
      {{ description }}
    </p>
  </div>
</template>
