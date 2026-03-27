<template>
  <div
    :dir="direction"
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
const { direction } = useSiteI18n();
</script>
