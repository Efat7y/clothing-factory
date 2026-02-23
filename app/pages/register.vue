<template>
  <div class="w-full max-w-md space-y-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl">
    <h1 class="text-center text-2xl font-bold text-white">Create Account</h1>
    <p class="text-center text-sm text-slate-400">Create your account to start shopping</p>

    <form class="grid gap-4" @submit.prevent="register">
      <input
        v-model="email"
        type="email"
        placeholder="Email"
        class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-white outline-none transition focus:border-blue-500"
        required
      >
      <input
        v-model="password"
        type="password"
        placeholder="Password"
        class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-white outline-none transition focus:border-blue-500"
        required
      >
      <button
        type="submit"
        class="w-full rounded-xl bg-blue-600 p-3 font-semibold text-white transition hover:bg-blue-500"
      >
        Register
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

definePageMeta({ layout: "auth" });

const email = ref("");
const password = ref("");
const { $supabase } = useNuxtApp();

async function register() {
  try {
    const { data, error } = await $supabase.auth.signUp({
      email: email.value,
      password: password.value,
    });

    if (error) throw error;

    if (data.user) {
      await $supabase.from("users").upsert({
        id: data.user.id,
        role: "user",
        email: email.value,
      });
    }

    alert("Registered successfully");
    await navigateTo("/login");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    alert(`Registration failed: ${message}`);
  }
}
</script>
