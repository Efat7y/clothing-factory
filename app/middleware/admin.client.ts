export default defineNuxtRouteMiddleware(async () => {
  try {
    const { $supabase } = useNuxtApp();
    const { data } = await $supabase.auth.getSession();
    if (!data.session?.user) {
      return navigateTo("/login");
    }
  } catch {
    return navigateTo("/login");
  }

  try {
    await $fetch("/api/auth/me");
  } catch {
    return navigateTo("/login");
  }
});
