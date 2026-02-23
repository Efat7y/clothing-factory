<template>
  <div
    v-for="i in 6"
    :key="i"
    class="animate-pulse rounded-2xl
           border border-slate-800 bg-slate-900"
  >
    <div class="h-40 bg-slate-800"/>
    <div class="p-4 space-y-3">
      <div class="h-4 w-3/4 bg-slate-700 rounded"/>
      <div class="h-4 w-1/3 bg-slate-700 rounded"/>
    </div>
  </div>
</template>
