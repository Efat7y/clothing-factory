<template>
  <div
    class="animate-pulse rounded-lg bg-slate-800"
    :style="{ width, height }"
  />
</template>

<script setup lang="ts">
defineProps<{
  width?: string;
  height?: string;
}>();
</script>
