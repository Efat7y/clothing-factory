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

const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);

// form
const name = ref("");
const price = ref<number | null>(null);
const image = ref<string>("");
const file = ref<File | null>(null);

// fetch product
const fetchProduct = async () => {
  try {
    const id = route.params.id as string;
    const { data, error: fetchError } = await $supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !data) {
      error.value = "Product not found";
      return;
    }

    name.value = data.name;
    price.value = data.price;
    image.value = data.image || "";
  } catch (err) {
    console.error(err);
    error.value = "Failed to load product";
  } finally {
    loading.value = false;
  }
};

// file change
const handleFile = (e: Event) => {
  file.value = (e.target as HTMLInputElement).files?.[0] || null;
};

// save
const saveProduct = async () => {
  if (!name.value.trim() || price.value === null) return;

  saving.value = true;

  try {
    let imageUrl = image.value;

    // upload new image if selected
    if (file.value) {
      const [uploaded] = await uploadImages([file.value]);
      if (uploaded) imageUrl = uploaded;
    }

    await $supabase
      .from("products")
      .update({
        name: name.value.trim(),
        price: Number(price.value),
        image: imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", route.params.id as string);

    router.push("/admin/products");
  } catch (err) {
    console.error(err);
    alert("Failed to update product");
  } finally {
    saving.value = false;
  }
};

onMounted(fetchProduct);
</script>

<template>
  <div class="max-w-3xl mx-auto space-y-10">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold">Edit Product ✏️</h1>
      <p class="text-slate-400 mt-1">
        Update product information
      </p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="skeleton h-10 w-2/3" />
      <div class="skeleton h-10" />
      <div class="skeleton h-52" />
    </div>

    <!-- Error -->
    <div
      v-else-if="error"
      class="rounded-xl border border-red-500/30
             bg-red-500/10 p-6 text-red-400"
    >
      {{ error }}
    </div>

    <!-- Form -->
    <div
      v-else
      class="rounded-2xl border border-slate-800
             bg-slate-900 p-6 space-y-6"
    >
      <!-- Name -->
      <div class="space-y-2">
        <label class="text-sm text-slate-400">
          Product Name
        </label>
        <input
          v-model="name"
          class="input"
          placeholder="Product name"
        >
      </div>

      <!-- Price -->
      <div class="space-y-2">
        <label class="text-sm text-slate-400">
          Price
        </label>
        <input
          v-model.number="price"
          type="number"
          class="input"
          placeholder="Price"
        >
      </div>

      <!-- Image -->
      <div class="space-y-3">
        <label class="text-sm text-slate-400">
          Product Image
        </label>

        <div
          v-if="image"
          class="h-48 rounded-xl overflow-hidden
                 border border-slate-800"
        >
          <img
            :src="image"
            class="w-full h-full object-cover"
          >
        </div>

        <input type="file" @change="handleFile" >
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-4">
        <button
          :disabled="saving"
          class="px-6 py-3 rounded-xl
                 bg-blue-600 hover:bg-blue-500
                 disabled:opacity-50 transition
                 font-semibold"
          @click="saveProduct"
        >
          {{ saving ? "Saving..." : "Save Changes" }}
        </button>

        <NuxtLink
          to="/admin/products"
          class="px-6 py-3 rounded-xl
                 bg-slate-800 hover:bg-slate-700
                 transition"
        >
          Cancel
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.input {
  @apply w-full rounded-xl bg-slate-800
         border border-slate-700
         px-4 py-2 text-white
         focus:outline-none focus:border-blue-500;
}

.skeleton {
  @apply rounded-xl bg-slate-800 animate-pulse;
}
</style>
