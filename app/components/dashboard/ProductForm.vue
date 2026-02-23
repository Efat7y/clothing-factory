<script setup lang="ts">
import { ref } from "vue";
import { useUploadImages } from "~/composables/useUploadImages";

const emit = defineEmits(["submit"]);
const { uploadImages } = useUploadImages();

const name = ref("");
const price = ref<number | null>(null);
const description = ref("");
const categoryOptions = [
  { value: "mens", label: "رجالي" },
  { value: "youth", label: "شبابي" },
  { value: "womens", label: "بناتي" },
  { value: "kids", label: "أطفالي" },
];
const category = ref("mens");
const allSizes = ["28", "30", "32", "34", "36", "38", "40"];
const sizes = ref<string[]>([]);
const files = ref<File[]>([]);
const previews = ref<string[]>([]);
const submitting = ref(false);
const formError = ref<string | null>(null);

const handleFiles = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (!target.files) return;

  files.value = Array.from(target.files);
  previews.value = files.value.map(f => URL.createObjectURL(f));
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
    formError.value = error instanceof Error ? error.message : "Failed to add product";
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
    <h2 class="text-xl font-bold">Add Product</h2>

    <input v-model="name" placeholder="Product name" class="input" >
    <input v-model.number="price" type="number" placeholder="Price" class="input" >
    <select v-model="category" class="input">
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
      placeholder="Description / specs"
      class="input min-h-24"
    />

    <div class="space-y-2">
      <p class="text-sm font-medium text-slate-300">
        Available Sizes
      </p>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="size in allSizes"
          :key="size"
          class="cursor-pointer rounded-lg border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:border-blue-500"
        >
          <input
            v-model="sizes"
            :value="size"
            type="checkbox"
            class="mr-2"
          >
          {{ size }}
        </label>
      </div>
    </div>

    <input type="file" multiple @change="handleFiles" >

    <div v-if="previews.length" class="grid grid-cols-3 gap-3">
      <img
        v-for="(img, i) in previews"
        :key="i"
        :src="img"
        class="h-24 w-full object-cover rounded-lg border border-slate-700"
      >
    </div>

    <button
      :disabled="submitting"
      class="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 transition font-semibold"
      @click="submitForm"
    >
      {{ submitting ? "Adding..." : "Add Product" }}
    </button>

    <p v-if="formError" class="text-sm text-red-400">
      {{ formError }}
    </p>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.input {
  @apply w-full px-4 py-2 rounded-xl
         bg-slate-800 border border-slate-700
         text-white focus:outline-none
         focus:border-blue-500;
}
</style>
