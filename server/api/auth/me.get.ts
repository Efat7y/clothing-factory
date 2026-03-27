export default defineEventHandler((event) => {
  const token = getCookie(event, "token");
  const config = useRuntimeConfig();
  const adminEmail = String(config.adminEmail || "admin@site.com").trim().toLowerCase();
  const normalizedToken = String(token || "").trim().toLowerCase();

  if (!normalizedToken || normalizedToken !== adminEmail) {
    throw createError({ statusCode: 401 });
  }
  return { user: { email: normalizedToken } };
});
