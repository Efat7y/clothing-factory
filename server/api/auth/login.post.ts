export default defineEventHandler(async (event) => {
  const { email } = await readBody(event);

  if (email === "admin@site.com") {
    setCookie(event, "token", email, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { user: { email } };
  }

  throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
});
