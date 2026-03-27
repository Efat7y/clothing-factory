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
const { t } = useSiteI18n();
const selectedPeriod = ref<StatsPeriod>("all");

const periodOptions = computed<Array<{ value: StatsPeriod; label: string }>>(() => [
  { value: "today", label: t("admin.period.today") },
  { value: "week", label: t("admin.period.week") },
  { value: "month", label: t("admin.period.month") },
  { value: "all", label: t("admin.period.all") },
]);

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
    <div class="space-y-8">
      <section class="admin-hero rounded-[2rem] border p-6 sm:p-8">
        <div class="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div class="max-w-3xl">
            <p class="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600 dark:text-blue-300">
              {{ t("admin.topbarTitle") }}
            </p>
            <h1 class="mt-3 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              {{ t("admin.dashboardTitle") }}
            </h1>
            <p class="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              {{ t("admin.dashboardSubtitle") }}
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              v-for="option in periodOptions"
              :key="option.value"
              class="rounded-2xl border px-4 py-2 text-sm font-semibold transition"
              :class="selectedPeriod === option.value ? 'border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-slate-500'"
              @click="setPeriod(option.value)"
            >
              {{ option.label }}
            </button>
          </div>
        </div>
      </section>

      <p v-if="error" class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
        {{ error }}
      </p>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <template v-if="loading">
          <StatSkeleton v-for="i in 4" :key="i" />
        </template>

        <TransitionGroup v-else name="fade-up" tag="div" class="contents">
          <DashboardStat key="products" :title="t('admin.stats.products')" :value="stats.products">
            #
          </DashboardStat>
          <DashboardStat key="revenue" :title="t('admin.stats.revenue')" :value="formattedRevenue">
            $
          </DashboardStat>
          <DashboardStat key="orders" :title="t('admin.stats.orders')" :value="stats.orders">
            O
          </DashboardStat>
          <DashboardStat key="users" :title="t('admin.stats.users')" :value="stats.users">
            U
          </DashboardStat>
        </TransitionGroup>
      </div>

      <section class="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div class="admin-panel rounded-[1.75rem] border p-6">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold text-slate-950 dark:text-white">{{ t("admin.stats.revenue") }}</h2>
              <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ t("admin.dashboardSubtitle") }}</p>
            </div>
            <div class="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-bold text-white">
              {{ formattedRevenue }}
            </div>
          </div>

          <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div class="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{{ t("admin.stats.products") }}</p>
              <p class="mt-3 text-2xl font-bold text-slate-950 dark:text-white">{{ stats.products }}</p>
            </div>
            <div class="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{{ t("admin.stats.orders") }}</p>
              <p class="mt-3 text-2xl font-bold text-slate-950 dark:text-white">{{ stats.orders }}</p>
            </div>
            <div class="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{{ t("admin.stats.users") }}</p>
              <p class="mt-3 text-2xl font-bold text-slate-950 dark:text-white">{{ stats.users }}</p>
            </div>
          </div>
        </div>

        <div class="admin-panel rounded-[1.75rem] border p-6">
          <h2 class="text-xl font-bold text-slate-950 dark:text-white">{{ t("admin.period.all") }}</h2>
          <p class="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {{ t("admin.dashboardSubtitle") }}
          </p>

          <div class="mt-6 space-y-3">
            <div
              v-for="option in periodOptions"
              :key="`summary-${option.value}`"
              class="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <span class="font-medium text-slate-700 dark:text-slate-200">{{ option.label }}</span>
              <span class="text-sm font-semibold text-blue-600 dark:text-blue-300">
                {{ option.value === selectedPeriod ? t("admin.period.all") : "..." }}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </FadeIn>
</template>
