<script setup lang="ts">
import { onMounted, ref } from "vue";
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

const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);

const name = ref("");
const price = ref<number | null>(null);
const image = ref<string>("");
const file = ref<File | null>(null);

const fetchProduct = async () => {
  try {
    const id = route.params.id as string;
    const { data, error: fetchError } = await $supabase.from("products").select("*").eq("id", id).single();

    if (fetchError || !data) {
      error.value = t("admin.productNotFound");
      return;
    }

    name.value = data.name;
    price.value = data.price;
    image.value = data.image || "";
  } catch (err) {
    console.error(err);
    error.value = t("admin.loadProductFailed");
  } finally {
    loading.value = false;
  }
};

const handleFile = (e: Event) => {
  file.value = (e.target as HTMLInputElement).files?.[0] || null;
};

const saveProduct = async () => {
  if (!name.value.trim() || price.value === null) return;

  saving.value = true;

  try {
    let imageUrl = image.value;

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
    alert(t("admin.updateProductFailed"));
  } finally {
    saving.value = false;
  }
};

onMounted(fetchProduct);
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-10">
    <div>
      <h1 class="text-3xl font-bold">{{ t("admin.editProduct") }}</h1>
      <p class="mt-1 text-slate-400">
        {{ t("admin.updateProductInfo") }}
      </p>
    </div>

    <div v-if="loading" class="space-y-4">
      <div class="skeleton h-10 w-2/3" />
      <div class="skeleton h-10" />
      <div class="skeleton h-52" />
    </div>

    <div
      v-else-if="error"
      class="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-400"
    >
      {{ error }}
    </div>

    <div
      v-else
      class="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"
    >
      <div class="space-y-2">
        <label class="text-sm text-slate-400">
          {{ t("admin.productName") }}
        </label>
        <input
          v-model="name"
          class="input"
          :placeholder="t('admin.productName')"
        >
      </div>

      <div class="space-y-2">
        <label class="text-sm text-slate-400">
          {{ t("admin.priceLabel") }}
        </label>
        <input
          v-model.number="price"
          type="number"
          class="input"
          :placeholder="t('admin.priceLabel')"
        >
      </div>

      <div class="space-y-3">
        <label class="text-sm text-slate-400">
          {{ t("admin.productImage") }}
        </label>

        <div
          v-if="image"
          class="h-48 overflow-hidden rounded-xl border border-slate-800"
        >
          <img
            :src="image"
            class="h-full w-full object-cover"
          >
        </div>

        <input type="file" @change="handleFile" >
      </div>

      <div class="flex items-center gap-4">
        <button
          :disabled="saving"
          class="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
          @click="saveProduct"
        >
          {{ saving ? t("admin.saving") : t("admin.saveChanges") }}
        </button>

        <NuxtLink
          to="/admin/products"
          class="rounded-xl bg-slate-800 px-6 py-3 transition hover:bg-slate-700"
        >
          {{ t("admin.cancel") }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.input {
  @apply w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-white focus:outline-none focus:border-blue-500;
}

.skeleton {
  @apply animate-pulse rounded-xl bg-slate-800;
}
</style>
