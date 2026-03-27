export default defineNuxtConfig({
  modules: ["@nuxt/eslint", "@nuxt/ui"],

  runtimeConfig: {
    supabaseServiceRoleKey: "",
    adminEmail: "admin@site.com",
    public: {
      supabaseUrl: "",
      supabaseKey: "",
      supabaseStorageBucket: "products",
    },
  },

  css: ["~/assets/css/main.css"],
  devtools: { enabled: true },
  compatibilityDate: "2025-01-15",
});
