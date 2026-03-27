<script setup lang="ts">
import { computed } from "vue";

const emit = defineEmits(["delete"]);
const { t } = useSiteI18n();

const { product } = defineProps<{
  product: {
    id: string;
    name: string;
    price: number;
    category?: string | null;
    image?: string | null;
    images?: string[];
  };
}>();

const coverImage = computed(() => product?.images?.[0] || product?.image || "");
const categoryLabelMap = computed<Record<string, string>>(() => ({
  mens: t("category.mens"),
  youth: t("category.youth"),
  womens: t("category.womens"),
  kids: t("category.kids"),
}));
</script>

<template>
  <div
    v-if="product"
    class="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
  >
    <div class="h-40 bg-slate-800">
      <img
        v-if="coverImage"
        :src="coverImage"
        class="h-full w-full object-cover"
      >
      <div
        v-else
        class="flex h-full items-center justify-center text-slate-500"
      >
        {{ t("admin.noImage") }}
      </div>
    </div>

    <div class="space-y-3 p-4">
      <h3 class="font-semibold text-white">
        {{ product.name }}
      </h3>
      <p class="text-xs text-slate-400">
        {{ categoryLabelMap[product.category || "mens"] || (product.category || "mens") }}
      </p>
      <p class="text-blue-400">
        EGP {{ product.price }}
      </p>

      <div class="flex items-center gap-2">
        <NuxtLink
          :to="`/admin/products/${product.id}/edit`"
          class="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-500"
        >
          {{ t("admin.edit") }}
        </NuxtLink>
        <button
          class="rounded-lg bg-red-500/15 px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-500/25"
          @click="emit('delete', product.id)"
        >
          {{ t("admin.delete") }}
        </button>
      </div>
    </div>
  </div>
</template>
