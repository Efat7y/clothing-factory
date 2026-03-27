<script setup lang="ts">
import { computed } from "vue";
import { Moon, Sun } from "lucide-vue-next";

const colorMode = useColorMode();
const { t } = useSiteI18n();

const isDark = computed(() => colorMode.value === "dark");

const toggleTheme = () => {
  colorMode.preference = isDark.value ? "light" : "dark";
};

const label = computed(() => (isDark.value ? t("theme.light") : t("theme.dark")));
const ariaLabel = computed(() => (isDark.value ? t("theme.toggleToLight") : t("theme.toggleToDark")));
</script>

<template>
  <button
    type="button"
    class=" icon-link"
    :aria-label="ariaLabel"
    :title="label"
    @click="toggleTheme"
  >
    <Sun v-if="isDark" :size="18" />
    <Moon v-else :size="18" />
  </button>
</template>
