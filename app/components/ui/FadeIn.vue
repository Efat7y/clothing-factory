<template>
  <div
    class="transition-all duration-500 ease-out"
    :class="show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
const show = ref(false);

onMounted(() => {
  requestAnimationFrame(() => (show.value = true));
});
</script>
