<template>
  <header
    class="relative z-50 flex items-center justify-between h-16 px-8 border-b border-slate-800 bg-slate-950/80 backdrop-blur"
  >
    <!-- Left -->
    <h2 class="text-lg font-semibold text-white tracking-wide">
      Admin Dashboard
    </h2>

    <!-- Right -->
    <div class="flex items-center gap-5">
      <span class="text-sm text-slate-400">
        {{ user?.email }}
      </span>

      <button
        class="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 active:scale-95 transition"
        @click="handleLogout"
      >
        Logout
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
const { user, logout } = useAuth();

const handleLogout = async () => {
  await logout();
  navigateTo("/login");
};
</script>
