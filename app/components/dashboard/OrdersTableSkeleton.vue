<template>
  <div
    class="animate-pulse rounded-2xl border border-slate-800 bg-slate-900"
  >
    <div
      v-for="i in 5"
      :key="i"
      class="flex items-center justify-between
             border-b border-slate-800 p-4 last:border-0"
    >
      <div class="space-y-2">
        <div class="h-3 w-32 bg-slate-700 rounded"/>
        <div class="h-3 w-48 bg-slate-700 rounded"/>
      </div>

      <div class="h-8 w-20 bg-slate-700 rounded"/>
    </div>
  </div>
</template>
