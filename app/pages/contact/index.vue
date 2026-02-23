<script setup lang="ts">
import { ref } from "vue";

definePageMeta({ layout: "default" });

const email = ref("");
const message = ref("");

const send = () => {
  alert("Message sent ✔️");
  email.value = "";
  message.value = "";
};
</script>

<template>
  <div class="max-w-xl space-y-6">
    <h1 class="text-4xl font-bold">Contact</h1>

    <input
      v-model="email"
      placeholder="Your email"
      class="input"
    >

    <textarea
      v-model="message"
      placeholder="Message"
      rows="4"
      class="input"
    />

    <button
      class="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500"
      @click="send"
    >
      Send Message
    </button>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.input {
  @apply w-full rounded-xl bg-slate-900 border border-slate-800
         px-4 py-3 text-white focus:outline-none focus:border-blue-500;
}
</style>
