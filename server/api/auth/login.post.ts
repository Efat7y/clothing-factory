export default defineEventHandler(async (event) => {
  const { email } = await readBody(event);
  const config = useRuntimeConfig();
  const adminEmail = String(config.adminEmail || "admin@site.com").trim().toLowerCase();
  const normalizedEmail = String(email || "").trim().toLowerCase();

  if (normalizedEmail && normalizedEmail === adminEmail) {
    setCookie(event, "token", normalizedEmail, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { user: { email: normalizedEmail } };
  }

  throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
});
