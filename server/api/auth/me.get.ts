export default defineEventHandler((event) => {
  const token = getCookie(event, "token");

  if (!token || token !== "admin@site.com") {
    throw createError({ statusCode: 401 });
  }

  return { user: { email: token } };
});
