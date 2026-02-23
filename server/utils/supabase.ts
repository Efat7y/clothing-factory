import { createClient } from "@supabase/supabase-js";

let warnedOnce = false;

const isPlaceholderKey = (value?: string) => {
  const normalized = value?.trim() || "";

  if (!normalized) {
    return true;
  }

  return ["YOUR_SERVICE_ROLE_KEY", "CHANGE_ME", "PLACEHOLDER"].some((token) =>
    normalized.toUpperCase().includes(token),
  );
};

const detectSupabaseKeyType = (value?: string) => {
  const normalized = value?.trim() || "";
  if (!normalized) return "missing";
  if (normalized.startsWith("sb_publishable_")) return "publishable";
  if (normalized.startsWith("sb_secret_")) return "secret";
  if (normalized.startsWith("eyJ")) return "jwt";
  return "unknown";
};

const decodeJwtPayload = (token?: string) => {
  const raw = token?.trim() || "";
  if (!raw) return null;

  const parts = raw.split(".");
  const payloadPart = parts[1];
  if (!payloadPart) return null;

  try {
    const base64 = payloadPart
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(payloadPart.length / 4) * 4, "=");

    const json = Buffer.from(base64, "base64").toString("utf8");
    return JSON.parse(json) as { role?: string; ref?: string };
  } catch {
    return null;
  }
};

export const getServerSupabaseClient = () => {
  const config = useRuntimeConfig();
  const serviceRoleKey = config.supabaseServiceRoleKey;
  const supabaseUrl = config.public.supabaseUrl;
  const fallbackAnonKey = config.public.supabaseKey;
  const hasServiceRoleKey = !isPlaceholderKey(serviceRoleKey);
  const resolvedKey = hasServiceRoleKey
    ? serviceRoleKey?.trim()
    : fallbackAnonKey?.trim();

  if (!resolvedKey) {
    throw createError({
      statusCode: 500,
      statusMessage: "Supabase server key is not configured.",
    });
  }

  if (!hasServiceRoleKey && !warnedOnce) {
    warnedOnce = true;
    console.warn(
      "[supabase] NUXT_SUPABASE_SERVICE_ROLE_KEY is missing/placeholder. Falling back to anon key on server.",
    );
  }

  return createClient(
    supabaseUrl,
    resolvedKey,
  );
};

export const getServerSupabaseClientStrict = () => {
  const config = useRuntimeConfig();
  const serviceRoleKey = config.supabaseServiceRoleKey;
  const supabaseUrl = config.public.supabaseUrl;
  const hasServiceRoleKey = !isPlaceholderKey(serviceRoleKey);
  const resolvedKey = hasServiceRoleKey ? serviceRoleKey?.trim() : "";
  const keyType = detectSupabaseKeyType(resolvedKey);

  if (!hasServiceRoleKey || !resolvedKey) {
    throw createError({
      statusCode: 500,
      statusMessage: "Server is missing NUXT_SUPABASE_SERVICE_ROLE_KEY.",
    });
  }

  if (keyType === "publishable") {
    throw createError({
      statusCode: 500,
      statusMessage: "NUXT_SUPABASE_SERVICE_ROLE_KEY is using sb_publishable key. Use service_role key.",
    });
  }

  const payload = decodeJwtPayload(resolvedKey);
  if (payload?.role === "anon") {
    throw createError({
      statusCode: 500,
      statusMessage: "NUXT_SUPABASE_SERVICE_ROLE_KEY is using anon key. Use service_role key.",
    });
  }

  return createClient(
    supabaseUrl,
    resolvedKey,
  );
};
