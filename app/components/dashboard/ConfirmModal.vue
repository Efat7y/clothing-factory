<template>
  <div class="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
    <div class="bg-slate-900 p-6 rounded-2xl w-full max-w-sm space-y-4">
      <h3 class="text-xl font-bold">{{ title }}</h3>
      <p class="text-gray-400">{{ message }}</p>

      <div class="flex gap-3 justify-end">
        <button
          class="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
          @click="$emit('cancel')"
        >
          Cancel
        </button>

        <button
          class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700"
          @click="$emit('confirm')"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  message: string;
}>();
defineEmits(["cancel", "confirm"]);
</script>
