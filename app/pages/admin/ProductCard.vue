<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{
  product: {
    id: string;
    name: string;
    price: number;
    image?: string | null;
    images?: string[];
  };
}>();

const emit = defineEmits(["delete"]);
const { t } = useSiteI18n();
const open = ref(false);

const coverImage = computed(() => props.product.images?.[0] || props.product.image || "");
</script>

<template>
  <div
    class="group relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-800 transition hover:-translate-y-1 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/20"
    @click="open = false"
  >
    <div class="h-40 overflow-hidden bg-slate-800">
      <img
        v-if="coverImage"
        :src="coverImage"
        class="h-full w-full object-cover transition group-hover:scale-105"
      >
      <div
        v-else
        class="flex h-full items-center justify-center text-slate-500"
      >
        {{ t("admin.noImage") }}
      </div>
    </div>

    <div class="space-y-2 p-4">
      <h3 class="line-clamp-1 font-semibold text-white">
        {{ product.name }}
      </h3>
      <p class="text-sm text-slate-400">
        EGP {{ product.price }}
      </p>
    </div>

    <button
      class="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800/80 text-slate-300 transition hover:bg-slate-700"
      @click.stop="open = !open"
    >
      ...
    </button>

    <div
      v-if="open"
      class="absolute right-3 top-14 z-20 w-40 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-xl"
    >
      <NuxtLink
        :to="`/admin/products/${product.id}/edit`"
        class="flex items-center gap-3 px-4 py-3 text-slate-300 transition hover:bg-slate-800"
      >
        <span class="text-blue-400">E</span>
        {{ t("admin.edit") }}
      </NuxtLink>

      <div class="h-px bg-slate-800" />

      <button
        class="flex w-full items-center gap-3 px-4 py-3 text-red-400 transition hover:bg-red-500/10"
        @click.stop="emit('delete', product.id); open = false"
      >
        <span>D</span>
        {{ t("admin.delete") }}
      </button>
    </div>
  </div>
</template>
