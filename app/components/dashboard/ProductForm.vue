<script setup lang="ts">
import { computed, ref } from "vue";
import { useUploadImages } from "~/composables/useUploadImages";

const emit = defineEmits(["submit"]);
const { uploadImages } = useUploadImages();
const { t } = useSiteI18n();

const name = ref("");
const price = ref<number | null>(null);
const description = ref("");
const category = ref("mens");
const allSizes = ["28", "30", "32", "34", "36", "38", "40"];
const sizes = ref<string[]>([]);
const files = ref<File[]>([]);
const previews = ref<string[]>([]);
const submitting = ref(false);
const formError = ref<string | null>(null);

const categoryOptions = computed(() => [
  { value: "mens", label: t("category.mens") },
  { value: "youth", label: t("category.youth") },
  { value: "womens", label: t("category.womens") },
  { value: "kids", label: t("category.kids") },
]);

const handleFiles = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (!target.files) return;

  files.value = Array.from(target.files);
  previews.value = files.value.map((file) => URL.createObjectURL(file));
};

const submitForm = async () => {
  if (!name.value.trim() || price.value === null || !files.value.length || !sizes.value.length) return;

  submitting.value = true;
  formError.value = null;

  try {
    const images = await uploadImages(files.value);

    emit("submit", {
      name: name.value.trim(),
      price: Number(price.value),
      category: category.value,
      description: description.value.trim(),
      sizes: sizes.value,
      image: images[0],
      images,
    });

    name.value = "";
    price.value = null;
    description.value = "";
    category.value = "mens";
    sizes.value = [];
    files.value = [];
    previews.value = [];
  } catch (error: unknown) {
    formError.value = error instanceof Error ? error.message : t("admin.addProductFailed");
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="admin-panel space-y-4 rounded-[1.75rem] border p-6">
    <h2 class="text-xl font-bold text-slate-950 dark:text-white">{{ t("admin.addProduct") }}</h2>

    <input v-model="name" :placeholder="t('admin.productName')" class="admin-form-field w-full px-4 py-3 outline-none transition" >
    <input v-model.number="price" type="number" :placeholder="t('admin.priceLabel')" class="admin-form-field w-full px-4 py-3 outline-none transition" >
    <select v-model="category" class="admin-form-field w-full px-4 py-3 outline-none transition">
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
      :placeholder="t('admin.descriptionSpecs')"
      class="admin-form-field min-h-24 w-full px-4 py-3 outline-none transition"
    />

    <div class="space-y-2">
      <p class="text-sm font-medium text-slate-700 dark:text-slate-300">
        {{ t("admin.availableSizes") }}
      </p>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="size in allSizes"
          :key="size"
          class="admin-option-chip cursor-pointer px-3 py-1.5 text-sm font-medium transition"
        >
          <input
            v-model="sizes"
            :value="size"
            type="checkbox"
            class="mr-2 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-700"
          >
          {{ size }}
        </label>
      </div>
    </div>

    <input
      type="file"
      multiple
      class="admin-form-field block w-full border border-dashed px-4 py-3 text-sm text-slate-600 file:mr-4 file:rounded-xl file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white dark:text-slate-300 dark:file:bg-blue-500"
      @change="handleFiles"
    >

    <div v-if="previews.length" class="grid grid-cols-3 gap-3">
      <img
        v-for="(img, i) in previews"
        :key="i"
        :src="img"
        class="h-24 w-full rounded-xl border border-slate-300 object-cover dark:border-slate-700"
      >
    </div>

    <button
      :disabled="submitting"
      class="w-full rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500"
      @click="submitForm"
    >
      {{ submitting ? t("admin.adding") : t("admin.addProduct") }}
    </button>

    <p v-if="formError" class="text-sm text-red-500 dark:text-red-300">
      {{ formError }}
    </p>
  </div>
</template>
