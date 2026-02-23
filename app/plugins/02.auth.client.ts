import type {
  AuthChangeEvent,
  Session,
  SupabaseClient,
  User,
} from "@supabase/supabase-js";

export default defineNuxtPlugin(async (nuxtApp) => {
  const user = useState<User | null>("auth-user", () => null);
  const ready = useState<boolean>("auth-ready", () => false);
  const supabase = nuxtApp.$supabase as SupabaseClient;

  const { data } = await supabase.auth.getSession();
  user.value = data.session?.user ?? null;
  ready.value = true;

  supabase.auth.onAuthStateChange(
    (_event: AuthChangeEvent, session: Session | null) => {
    user.value = session?.user ?? null;
    },
  );
});
