<template>
  <div class="site-section w-full max-w-md space-y-5 rounded-2xl border p-8 shadow-xl">
    <h1 class="text-center text-2xl font-bold text-slate-950 dark:text-white">{{ t("auth.registerTitle") }}</h1>
    <p class="text-center text-sm text-slate-500 dark:text-slate-400">{{ t("auth.registerSubtitle") }}</p>

    <form class="grid gap-4" @submit.prevent="register">
      <input
        v-model="email"
        type="email"
        :placeholder="t('auth.email')"
        class="site-input w-full rounded-xl border px-3 py-3 outline-none transition focus:border-blue-500"
        required
      >
      <input
        v-model="password"
        type="password"
        :placeholder="t('auth.password')"
        class="site-input w-full rounded-xl border px-3 py-3 outline-none transition focus:border-blue-500"
        required
      >
      <button
        type="submit"
        class="w-full rounded-xl bg-blue-600 p-3 font-semibold text-white transition hover:bg-blue-500"
      >
        {{ t("auth.register") }}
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
const { t } = useSiteI18n();

async function register() {
  try {
    const normalizedEmail = email.value.trim().toLowerCase();
    const { data, error } = await $supabase.auth.signUp({
      email: normalizedEmail,
      password: password.value,
    });

    if (error) throw error;

    if (data.user) {
      await $supabase.from("users").upsert({
        id: data.user.id,
        role: "user",
        email: normalizedEmail,
      });
    }

    if (!data.session) {
      alert(t("auth.registrationConfirm"));
    } else {
      alert(t("auth.registrationSuccess"));
    }

    await navigateTo("/login");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    alert(t("auth.registrationFailed", { message }));
  }
}
</script>
