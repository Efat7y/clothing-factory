<template>
  <aside
    class="w-72 h-full bg-gradient-to-b from-[#0f172a] to-[#020617] px-3 space-y-8"
  >
    <h1 class="text-2xl font-extrabold tracking-wide">Admin Panel</h1>

    <nav class="space-y-2">
      <NuxtLink to="/admin" class="link">Dashboard</NuxtLink>
      <NuxtLink to="/admin/orders" class="link">Orders</NuxtLink>
      <NuxtLink to="/admin/products" class="link">Products</NuxtLink>
      <NuxtLink to="/admin/promotions" class="link">Promotions</NuxtLink>
      <NuxtLink to="/admin/testimonials" class="link">Testimonials</NuxtLink>
      <NuxtLink to="/admin/home-analytics" class="link">Home Analytics</NuxtLink>
    </nav>
  </aside>
</template>
<style scoped>
.link {
  display: block;
  padding: 12px 16px;
  border-radius: 12px;
  color: #cbd5f5;
  transition: 0.2s;
}
.link:hover {
  background: rgba(99, 102, 241, 0.15);
}
.router-link-active {
  background: rgba(99, 102, 241, 0.3);
  color: white;
}
</style>
