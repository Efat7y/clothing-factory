<script setup lang="ts">
definePageMeta({ layout: "default" });

const { t } = useSiteI18n();
</script>

<template>
  <div class="max-w-3xl space-y-6">
    <h1 class="text-4xl font-bold">{{ t("about.title") }}</h1>

    <p class="text-slate-400 text-lg">
      {{ t("about.lead") }}
    </p>

    <p class="text-slate-400">
      {{ t("about.body") }}
    </p>
  </div>
</template>
