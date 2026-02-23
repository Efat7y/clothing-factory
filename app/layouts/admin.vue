<template>
  <div class="min-h-screen flex bg-slate-950 text-white">
    <!-- Sidebar -->
    <aside
      class="w-72 shrink-0 bg-slate-900 border-r border-slate-800 px-0 py-8 flex flex-col"
    >
      <!-- Brand -->
      <div class="mb-10">
        <h2 class="text-2xl text-center font-extrabold tracking-tight">⚡ Admin</h2>
        <p class="text-sm text-center text-slate-400">Control Panel</p>
      </div>

      <!-- Navigation -->
      <Sidebar />
    </aside>

    <!-- Content -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Topbar -->
      <Topbar />

      <!-- Page -->
      <main
        class="flex-1 p-8 overflow-y-auto
               bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"
      >
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import Sidebar from "~/components/dashboard/Sidebar.vue";
import Topbar from "~/components/dashboard/Topbar.vue";
</script>
