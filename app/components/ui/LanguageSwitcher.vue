<script setup lang="ts">
import { Languages } from "lucide-vue-next";

const { locale, toggleLocale, t } = useSiteI18n();
</script>

<template>
  <button
    type="button"
    class="icon-link"
    :aria-label="t('lang.switch')"
    :title="`${locale.toUpperCase()} / ${t('lang.switch')}`"
    @click="toggleLocale"
  >
    <Languages :size="18" />
  </button>
</template>
