<script setup lang="ts">
import { ref, onMounted } from "vue";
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

const name = ref("");
const price = ref<number | null>(null);
const category = ref("mens");
const description = ref("");
const images = ref<string[]>([]);
const files = ref<File[]>([]);
const categoryOptions = [
  { value: "mens", label: "رجالي" },
  { value: "youth", label: "شبابي" },
  { value: "womens", label: "بناتي" },
  { value: "kids", label: "أطفالي" },
];
const allSizes = ["28", "30", "32", "34", "36", "38", "40"];
const sizes = ref<string[]>([]);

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
  const uploaded = files.value.length
    ? await uploadImages(files.value)
    : [];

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
  <div class="max-w-4xl mx-auto space-y-6">
    <input v-model="name" class="input" >
    <input v-model.number="price" type="number" class="input" >
    <select v-model="category" class="input">
      <option
        v-for="option in categoryOptions"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
    <textarea v-model="description" class="input min-h-24" placeholder="Description" />

    <div class="flex flex-wrap gap-2">
      <label
        v-for="size in allSizes"
        :key="size"
        class="cursor-pointer rounded-lg border border-slate-700 px-3 py-1 text-sm text-slate-200"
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
    <input type="file" multiple @change="handleFiles" >
    <button class="btn" @click="saveProduct">Save</button>
  </div>
</template>

<style scoped>
@reference "tailwindcss";
.input {
  @apply w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2;
}
.btn {
  @apply px-8 py-3 bg-blue-600 rounded-xl font-semibold;
}
</style>
