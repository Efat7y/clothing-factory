<script setup lang="ts">
definePageMeta({ layout: "auth" });

const email = ref("");
const password = ref("");
const { $supabase } = useNuxtApp();

const login = async () => {
  try {
    const { error } = await $supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value,
    });

    if (error) throw error;

    await $fetch("/api/auth/login", {
      method: "POST",
      body: { email: email.value },
    });

    await navigateTo("/admin");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Login failed";
    alert(message);
  }
};
</script>

<template>
  <div class="mt-12 flex items-center justify-center py-12">
    <form
      class="w-full max-w-sm space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl"
      @submit.prevent="login"
    >
      <h1 class="text-center text-2xl font-bold text-white">
        Admin Login
      </h1>

      <input
        v-model="email"
        type="email"
        placeholder="Email"
        class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-white outline-none transition focus:border-blue-500"
      >

      <input
        v-model="password"
        type="password"
        placeholder="Password"
        class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-white outline-none transition focus:border-blue-500"
      >

      <button
        class="w-full rounded-xl bg-blue-600 p-3 font-bold text-white transition hover:bg-blue-500"
      >
        Login
      </button>
    </form>
  </div>
</template>
