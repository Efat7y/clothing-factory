<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useUploadImages } from "~/composables/useUploadImages";

definePageMeta({
  layout: "admin",
  middleware: ["auth", "admin-client"],
});

const route = useRoute();
const router = useRouter();
const { $supabase } = useNuxtApp();
const { uploadImages } = useUploadImages();
const { t } = useSiteI18n();

const name = ref("");
const price = ref<number | null>(null);
const category = ref("mens");
const description = ref("");
const images = ref<string[]>([]);
const files = ref<File[]>([]);
const sizes = ref<string[]>([]);
const allSizes = ["28", "30", "32", "34", "36", "38", "40"];

const categoryOptions = computed(() => [
  { value: "mens", label: t("category.mens") },
  { value: "youth", label: t("category.youth") },
  { value: "womens", label: t("category.womens") },
  { value: "kids", label: t("category.kids") },
]);

const fetchProduct = async () => {
  const { data, error } = await $supabase
    .from("products")
    .select("*")
    .eq("id", route.params.id as string)
    .single();

  if (error || !data) return;

  name.value = data.name;
  price.value = data.price;
  category.value = data.category || "mens";
  description.value = data.description || "";
  images.value = data.images || [];
  sizes.value = data.sizes || [];
};

const handleFiles = (e: Event) => {
  files.value = Array.from((e.target as HTMLInputElement).files || []);
};

const saveProduct = async () => {
  const uploaded = files.value.length ? await uploadImages(files.value) : [];

  await $supabase
    .from("products")
    .update({
      name: name.value,
      price: price.value,
      category: category.value,
      description: description.value,
      sizes: sizes.value,
      images: [...images.value, ...uploaded],
      image: [...images.value, ...uploaded][0] || null,
    })
    .eq("id", route.params.id as string);

  router.push("/admin/products");
};

onMounted(fetchProduct);
</script>

<template>
  <section class="mx-auto max-w-4xl space-y-6">
    <div class="admin-hero rounded-[2rem] border p-6 sm:p-8">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-300">
            {{ t("admin.productsTitle") }}
          </p>
          <h1 class="mt-3 text-3xl font-black tracking-tight text-slate-950 dark:text-white">
            {{ t("admin.editProduct") }}
          </h1>
          <p class="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {{ t("admin.updateProductInfo") }}
          </p>
        </div>

        <button
          class="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
          @click="saveProduct"
        >
          {{ t("admin.saveChanges") }}
        </button>
      </div>
    </div>

    <div class="admin-panel rounded-[2rem] border p-5 sm:p-6 lg:p-8">
      <div class="grid gap-5">
        <div class="grid gap-5 md:grid-cols-2">
          <input
            v-model="name"
            class="admin-form-field w-full px-4 py-3 outline-none transition"
            :placeholder="t('admin.productName')"
          >
          <input
            v-model.number="price"
            type="number"
            class="admin-form-field w-full px-4 py-3 outline-none transition"
            :placeholder="t('admin.priceLabel')"
          >
        </div>

        <select
          v-model="category"
          class="admin-form-field w-full px-4 py-3 outline-none transition"
        >
          <option
            v-for="option in categoryOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>

        <textarea
          v-model="description"
          class="admin-form-field min-h-32 w-full px-4 py-3 outline-none transition"
          :placeholder="t('admin.description')"
        />

        <div class="space-y-3">
          <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {{ t("admin.availableSizes") }}
          </p>
          <div class="flex flex-wrap gap-3">
            <label
              v-for="size in allSizes"
              :key="size"
              class="admin-option-chip inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-sm font-semibold transition"
            >
              <input
                v-model="sizes"
                :value="size"
                type="checkbox"
                class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              >
              <span>{{ size }}</span>
            </label>
          </div>
        </div>

        <div class="space-y-3">
          <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {{ t("admin.productImage") }}
          </p>
          <input
            type="file"
            multiple
            class="admin-form-field w-full cursor-pointer px-4 py-3 text-sm outline-none transition file:me-3 file:rounded-xl file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-700"
            @change="handleFiles"
          >
        </div>

        <div class="flex flex-wrap justify-end gap-3 pt-2">
          <NuxtLink
            to="/admin/products"
            class="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
          >
            {{ t("admin.cancel") }}
          </NuxtLink>
          <button
            class="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
            @click="saveProduct"
          >
            {{ t("admin.saveChanges") }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
