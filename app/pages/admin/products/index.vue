<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useProducts } from "~/composables/useProducts";

import ProductCard from "~/components/dashboard/ProductCard.vue";
import ProductForm from "~/components/dashboard/ProductForm.vue";
import ConfirmModal from "~/components/dashboard/ConfirmModal.vue";

definePageMeta({
  layout: "admin",
  middleware: ["admin-client"],
});

const { products, loading, error, fetchProducts, addProduct, deleteProduct } = useProducts();

const showConfirm = ref(false);
const selectedId = ref<string | null>(null);
const addError = ref<string | null>(null);

const openDelete = (id: string) => {
  selectedId.value = id;
  showConfirm.value = true;
};

const confirmDelete = async () => {
  await deleteProduct(selectedId.value!);
  await fetchProducts();
  showConfirm.value = false;
};

const handleAddProduct = async (payload: {
  name: string;
  price: number;
  category?: string;
  description?: string;
  sizes?: string[];
  image?: string;
  images?: string[];
}) => {
  addError.value = null;

  try {
    await addProduct(payload);
  } catch (error: unknown) {
    addError.value = error instanceof Error ? error.message : "Failed to add product";
  }
};

onMounted(fetchProducts);
</script>

<template>
  <div class="space-y-8">
    <h1 class="text-3xl font-bold">Products</h1>

    <ProductForm @submit="handleAddProduct" />
    <p v-if="addError" class="text-sm text-red-400">
      {{ addError }}
    </p>
    <p v-if="error" class="text-sm text-red-400">
      {{ error }}
    </p>

    <div
      v-if="!loading"
      class="grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      <ProductCard
        v-for="p in products"
        :key="p.id"
        :product="p"
        @delete="openDelete"
      />
    </div>

    <ConfirmModal
      v-if="showConfirm"
      title="Delete Product"
      message="Are you sure?"
      @confirm="confirmDelete"
      @cancel="showConfirm = false"
    />
  </div>
</template>
