<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import FadeIn from "~/components/ui/FadeIn.vue";
import StatSkeleton from "~/components/dashboard/StatSkeleton.vue";
import DashboardStat from "~/components/dashboard/Stat.vue";
import type { StatsPeriod } from "~/composables/useAdminStats";
import { useAdminStats } from "~/composables/useAdminStats";

definePageMeta({
  layout: "admin",
  middleware: ["admin-client"],
});

const { stats, loading, error, fetchStats } = useAdminStats();
const selectedPeriod = ref<StatsPeriod>("all");

const periodOptions: Array<{ value: StatsPeriod; label: string }> = [
  { value: "today", label: "Today" },
  { value: "week", label: "7 Days" },
  { value: "month", label: "30 Days" },
  { value: "all", label: "All Time" },
];

const formattedRevenue = computed(() => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(stats.value.revenue || 0);
});

let timer: ReturnType<typeof setInterval> | null = null;

onMounted(async () => {
  await fetchStats(selectedPeriod.value);
  timer = setInterval(() => fetchStats(selectedPeriod.value), 30000);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

const setPeriod = async (period: StatsPeriod) => {
  selectedPeriod.value = period;
  await fetchStats(period);
};
</script>

<template>
  <FadeIn>
    <div class="space-y-10">
      <div>
        <h1 class="text-3xl font-bold text-white">Dashboard</h1>
        <p class="mt-1 text-slate-400">
          Live overview of your jeans factory performance
        </p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button
            v-for="option in periodOptions"
            :key="option.value"
            class="rounded-lg border px-3 py-1.5 text-sm transition"
            :class="selectedPeriod === option.value ? 'border-blue-500 bg-blue-500/20 text-white' : 'border-slate-700 text-slate-300 hover:border-slate-500'"
            @click="setPeriod(option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <p v-if="error" class="text-sm text-red-400">
        {{ error }}
      </p>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <template v-if="loading">
          <StatSkeleton v-for="i in 4" :key="i" />
        </template>

        <TransitionGroup v-else name="fade-up" tag="div" class="contents">
          <DashboardStat key="products" title="Products" :value="stats.products">
            📦
          </DashboardStat>
          <DashboardStat key="revenue" title="Revenue" :value="formattedRevenue">
            💰
          </DashboardStat>
          <DashboardStat key="orders" title="Orders" :value="stats.orders">
            🛒
          </DashboardStat>
          <DashboardStat key="users" title="Users" :value="stats.users">
            👥
          </DashboardStat>
        </TransitionGroup>
      </div>
    </div>
  </FadeIn>
</template>
