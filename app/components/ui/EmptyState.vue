<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
  loading?: boolean;
}>();

const emit = defineEmits(["confirm", "cancel"]);
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center
           bg-black/60 backdrop-blur"
  >
    <div
      class="w-full max-w-md rounded-2xl
             bg-slate-900 border border-slate-800 p-6"
    >
      <h3 class="text-xl font-semibold text-white">
        {{ title }}
      </h3>

      <p v-if="description" class="mt-2 text-slate-400">
        {{ description }}
      </p>

      <div class="mt-6 flex justify-end gap-3">
        <button
          class="px-4 py-2 rounded-xl
                 bg-slate-800 text-slate-300
                 hover:bg-slate-700 transition"
          @click="emit('cancel')"
        >
          Cancel
        </button>

        <button
          :disabled="loading"
          class="px-4 py-2 rounded-xl
                 bg-red-500/20 text-red-400
                 hover:bg-red-500/30 transition"
          @click="emit('confirm')"
        >
          {{ loading ? "Deleting..." : "Delete" }}
        </button>
      </div>
    </div>
  </div>
</template>
