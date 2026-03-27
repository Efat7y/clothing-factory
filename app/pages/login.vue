<script setup lang="ts">
definePageMeta({ layout: "auth" });

const email = ref("");
const password = ref("");
const { $supabase } = useNuxtApp();
const { t } = useSiteI18n();
const errorMessage = ref("");
const infoMessage = ref("");
const needsEmailConfirmation = ref(false);
const resendingConfirmation = ref(false);

const login = async () => {
  errorMessage.value = "";
  infoMessage.value = "";
  needsEmailConfirmation.value = false;

  try {
    const normalizedEmail = email.value.trim().toLowerCase();

    const { error } = await $supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: password.value,
    });

    if (error) throw error;

    let isAdmin = false;

    try {
      await $fetch("/api/auth/login", {
        method: "POST",
        body: { email: normalizedEmail },
      });
      isAdmin = true;
    } catch (adminError: unknown) {
      const statusCode = (adminError as { statusCode?: number; data?: { statusCode?: number } })?.statusCode
        ?? (adminError as { data?: { statusCode?: number } })?.data?.statusCode;

      if (statusCode !== 401) {
        throw adminError;
      }

      // Ensure non-admin user has no stale admin cookie.
      await $fetch("/api/auth/logout", { method: "POST" });
    }

    await navigateTo(isAdmin ? "/admin" : "/");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Login failed";

    if (message.toLowerCase().includes("email not confirmed")) {
      needsEmailConfirmation.value = true;
      errorMessage.value = t("auth.emailNotConfirmed");
      return;
    }

    errorMessage.value = message;
  }
};

const resendConfirmation = async () => {
  const normalizedEmail = email.value.trim().toLowerCase();
  if (!normalizedEmail) {
    errorMessage.value = t("auth.enterEmailFirst");
    return;
  }

  resendingConfirmation.value = true;
  errorMessage.value = "";
  infoMessage.value = "";

  try {
    const { error } = await $supabase.auth.resend({
      type: "signup",
      email: normalizedEmail,
    });

    if (error) throw error;

    infoMessage.value = t("auth.confirmationSent");
  } catch (error: unknown) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to resend confirmation email.";
  }

  resendingConfirmation.value = false;
};
</script>

<template>
  <div class="mt-12 flex items-center justify-center py-12">
    <form
      class="site-section w-full max-w-sm space-y-4 rounded-2xl border p-8 shadow-xl"
      @submit.prevent="login"
    >
      <h1 class="text-center text-2xl font-bold text-slate-950 dark:text-white">
        {{ t("auth.loginTitle") }}
      </h1>

      <input
        v-model="email"
        type="email"
        :placeholder="t('auth.email')"
        class="site-input w-full rounded-xl border px-3 py-3 outline-none transition focus:border-blue-500"
      >

      <input
        v-model="password"
        type="password"
        :placeholder="t('auth.password')"
        class="site-input w-full rounded-xl border px-3 py-3 outline-none transition focus:border-blue-500"
      >

      <button
        class="w-full rounded-xl bg-blue-600 p-3 font-bold text-white transition hover:bg-blue-500"
      >
        {{ t("auth.login") }}
      </button>

      <p v-if="errorMessage" class="text-sm text-red-500 dark:text-red-400">
        {{ errorMessage }}
      </p>

      <div v-if="needsEmailConfirmation" class="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
        <p class="text-xs text-amber-700 dark:text-amber-200">
          {{ t("auth.confirmationHint") }}
        </p>
        <button
          type="button"
          class="w-full rounded-lg border border-amber-400/40 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-500/10 disabled:opacity-60"
          :disabled="resendingConfirmation"
          @click="resendConfirmation"
        >
          {{ resendingConfirmation ? t("auth.sending") : t("auth.resend") }}
        </button>
      </div>

      <p v-if="infoMessage" class="text-sm text-green-600 dark:text-green-400">
        {{ infoMessage }}
      </p>
    </form>
  </div>
</template>
