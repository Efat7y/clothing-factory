export default defineNuxtRouteMiddleware(async () => {
  try {
    const headers = import.meta.server ? useRequestHeaders(["cookie"]) : undefined;
    const me = await $fetch<{ user: { email: string } }>("/api/auth/me", {
      headers,
    });

    if (me.user.email !== "admin@site.com") {
      return navigateTo("/");
    }
  } catch {
    return navigateTo("/login");
  }

  try {
    const { $supabase } = useNuxtApp();
    const { data } = await $supabase.auth.getSession();
    if (!data.session?.user) {
      return navigateTo("/login");
    }
  } catch {
    return navigateTo("/login");
  }
});
