<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";

definePageMeta({
  layout: "default",
});

const route = useRoute();
const { $supabase } = useNuxtApp();
const { t } = useSiteI18n();

type Product = {
  id: string;
  name: string;
  price: number;
  category?: string | null;
  image?: string | null;
  images?: string[];
  description?: string;
};

const categoryLabelMap = computed<Record<string, string>>(() => ({
  mens: t("category.mens"),
  youth: t("category.youth"),
  womens: t("category.womens"),
  kids: t("category.kids"),
}));

const loading = ref(true);
const error = ref<string | null>(null);
const product = ref<Product | null>(null);
const activeIndex = ref(0);

const galleryImages = computed(() => {
  if (!product.value) return [];
  const list = Array.isArray(product.value.images) ? product.value.images.filter(Boolean) : [];
  if (list.length) return list;
  if (product.value.image) return [product.value.image];
  return [];
});

const currentImage = computed(() => galleryImages.value[activeIndex.value] || "");
const hasMultipleImages = computed(() => galleryImages.value.length > 1);
const categoryLabel = computed(() => {
  const key = product.value?.category || "mens";
  return categoryLabelMap.value[key] || key;
});

const nextImage = () => {
  if (!galleryImages.value.length) return;
  activeIndex.value = (activeIndex.value + 1) % galleryImages.value.length;
};

const prevImage = () => {
  if (!galleryImages.value.length) return;
  activeIndex.value = (activeIndex.value - 1 + galleryImages.value.length) % galleryImages.value.length;
};

const setImage = (index: number) => {
  activeIndex.value = index;
};

const fetchProduct = async () => {
  try {
    const id = route.params.id as string;
    const { data, error: fetchError } = await $supabase.from("products").select("*").eq("id", id).single();

    if (fetchError || !data) {
      error.value = t("admin.productNotFound");
      return;
    }

    product.value = data as Product;
  } catch {
    error.value = t("admin.loadProductFailed");
  } finally {
    loading.value = false;
  }
};

onMounted(fetchProduct);
</script>

<template>
  <div class="mx-auto max-w-6xl px-6 py-12">
    <div
      v-if="loading"
      class="grid grid-cols-1 gap-12 md:grid-cols-2"
    >
      <div class="skeleton h-[420px]" />
      <div class="space-y-5">
        <div class="skeleton h-10 w-2/3" />
        <div class="skeleton h-6 w-1/3" />
        <div class="skeleton h-28" />
        <div class="skeleton h-12 w-1/2" />
      </div>
    </div>

    <div
      v-else-if="error"
      class="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-400"
    >
      {{ error }}
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-12 rounded-3xl border border-slate-800 bg-slate-900/80 p-10 md:grid-cols-2"
    >
      <div class="space-y-3">
        <div class="relative h-[420px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <img
            v-if="currentImage"
            :src="currentImage"
            class="h-full w-full object-cover"
          >
          <div
            v-else
            class="flex h-full items-center justify-center text-slate-500"
          >
            {{ t("admin.noImage") }}
          </div>

          <button
            v-if="hasMultipleImages"
            class="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/80 px-3 py-2 text-white ring-1 ring-slate-700 hover:bg-slate-800"
            @click="prevImage"
          >
            &lt;
          </button>
          <button
            v-if="hasMultipleImages"
            class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/80 px-3 py-2 text-white ring-1 ring-slate-700 hover:bg-slate-800"
            @click="nextImage"
          >
            &gt;
          </button>
        </div>

        <div v-if="hasMultipleImages" class="grid grid-cols-5 gap-2">
          <button
            v-for="(img, index) in galleryImages"
            :key="img + index"
            class="overflow-hidden rounded-lg ring-1 transition"
            :class="index === activeIndex ? 'ring-blue-500' : 'ring-slate-700 hover:ring-slate-500'"
            @click="setImage(index)"
          >
            <img
              :src="img"
              class="h-16 w-full object-cover"
            >
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-center space-y-6">
        <h1 class="text-4xl font-extrabold leading-tight">
          {{ product?.name }}
        </h1>
        <p class="inline-flex w-fit rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
          {{ categoryLabel }}
        </p>

        <p class="text-3xl font-extrabold text-blue-400">
          EGP {{ product?.price }}
        </p>

        <p class="max-w-prose leading-relaxed text-slate-400">
          {{ product?.description || t("admin.noDescriptionAvailable") }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.skeleton {
  @apply animate-pulse rounded-xl bg-slate-800;
}
</style>
