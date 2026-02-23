import type { User } from "@supabase/supabase-js";

export const useAuth = () => {
  const { $supabase } = useNuxtApp();
  const user = useState<User | null>("user", () => null);

  const getUser = async () => {
    const { data } = await $supabase.auth.getUser();
    user.value = data.user;
  };

  const login = async (email: string, password: string) => {
    const { error } = await $supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!error) await getUser();

    return error;
  };

  const register = async (email: string, password: string) => {
    const { error } = await $supabase.auth.signUp({
      email,
      password,
    });

    if (!error) await getUser();

    return error;
  };

  const logout = async () => {
    await $supabase.auth.signOut();
    await $fetch("/api/auth/logout", { method: "POST" });
    user.value = null;
    navigateTo("/login");
  };

  return {
    user,
    getUser,
    login,
    register,
    logout,
  };
};
