<script setup lang="ts">
import { ref, computed } from "vue";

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
const open = ref(false);

// أول صورة أو فاضية
const coverImage = computed(() => {
  return props.product.images?.[0] || props.product.image || "";
});
</script>

<template>
  <div
    class="group relative overflow-hidden rounded-2xl
           border border-slate-800
           bg-gradient-to-br from-slate-900 to-slate-800
           transition hover:-translate-y-1
           hover:border-blue-500 hover:shadow-xl
           hover:shadow-blue-500/20"
    @click="open = false"
  >
    <!-- Image -->
    <div class="h-40 bg-slate-800 overflow-hidden">
      <img
        v-if="coverImage"
        :src="coverImage"
        class="h-full w-full object-cover
               group-hover:scale-105 transition"
      >
      <div
        v-else
        class="h-full flex items-center justify-center
               text-slate-500"
      >
        No Image
      </div>
    </div>

    <!-- Content -->
    <div class="p-4 space-y-2">
      <h3 class="font-semibold text-white line-clamp-1">
        {{ product.name }}
      </h3>
      <p class="text-slate-400 text-sm">
        ج.م {{ product.price }}
      </p>
    </div>

    <!-- Dropdown trigger -->
    <button
      class="absolute top-3 right-3
             w-9 h-9 rounded-lg
             bg-slate-800/80 text-slate-300
             flex items-center justify-center
             hover:bg-slate-700 transition"
      @click.stop="open = !open"
    >
      ⋮
    </button>

    <!-- Dropdown -->
    <div
      v-if="open"
      class="absolute top-14 right-3 z-20
             w-40 rounded-xl
             bg-slate-900 border border-slate-800
             shadow-xl overflow-hidden"
    >
      <!-- Edit -->
      <NuxtLink
        :to="`/admin/products/${product.id}/edit`"
        class="flex items-center gap-3 px-4 py-3
               text-slate-300 hover:bg-slate-800 transition"
      >
        <span class="text-blue-400">✏️</span>
        Edit
      </NuxtLink>

      <div class="h-px bg-slate-800" />

      <!-- Delete -->
      <button
        class="w-full flex items-center gap-3 px-4 py-3
               text-red-400 hover:bg-red-500/10 transition"
        @click.stop="emit('delete', product.id); open = false"
      >
        <span>🗑️</span>
        Delete
      </button>
    </div>
  </div>
</template>


