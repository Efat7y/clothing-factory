<script setup lang="ts">
const { t } = useSiteI18n();
const emit = defineEmits<{
  navigate: [];
}>();

const handleNavigate = () => {
  emit("navigate");
};
</script>

<template>
  <aside class="px-4">
    <nav class="space-y-2 rounded-[1.75rem] border border-slate-200/70 bg-white/60 p-2 dark:border-slate-800/80 dark:bg-slate-950/30">
      <NuxtLink to="/admin" class="admin-nav-link" @click="handleNavigate">{{ t("admin.dashboard") }}</NuxtLink>
      <NuxtLink to="/admin/orders" class="admin-nav-link" @click="handleNavigate">{{ t("admin.orders") }}</NuxtLink>
      <NuxtLink to="/admin/products" class="admin-nav-link" @click="handleNavigate">{{ t("admin.products") }}</NuxtLink>
      <NuxtLink to="/admin/promotions" class="admin-nav-link" @click="handleNavigate">{{ t("admin.promotions") }}</NuxtLink>
      <NuxtLink to="/admin/testimonials" class="admin-nav-link" @click="handleNavigate">{{ t("admin.testimonials") }}</NuxtLink>
      <NuxtLink to="/admin/home-analytics" class="admin-nav-link" @click="handleNavigate">{{ t("admin.homeAnalytics") }}</NuxtLink>
    </nav>
  </aside>
</template>
<style scoped>
.admin-nav-link {
  display: block;
  border-radius: 16px;
  padding: 14px 16px;
  font-weight: 700;
  color: #475569;
  text-align: start;
  transition: 0.2s;
}

.admin-nav-link:hover {
  background: rgba(37, 99, 235, 0.1);
  color: #0f172a;
  transform: translateX(-2px);
}

:global(.dark) .admin-nav-link {
  color: #cbd5e1;
}

:global(.dark) .admin-nav-link:hover {
  background: rgba(59, 130, 246, 0.16);
  color: #ffffff;
}

.router-link-active {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: white;
  box-shadow: 0 10px 20px rgba(37, 99, 235, 0.18);
  transform: none;
}
</style>
