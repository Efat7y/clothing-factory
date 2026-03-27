<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useHomeAnalytics } from "~/composables/useHomeAnalytics";

definePageMeta({
  layout: "admin",
  middleware: ["admin-client"],
});

type AnalyticsPeriod = "week" | "month" | "all";

const { loading, error, events, fetchEvents } = useHomeAnalytics();
const { t } = useSiteI18n();
const selectedPeriod = ref<AnalyticsPeriod>("month");
const seeding = ref(false);
const seedMessage = ref<string | null>(null);
const seedError = ref<string | null>(null);

const periodOptions = computed<Array<{ value: AnalyticsPeriod; label: string }>>(() => [
  { value: "week", label: t("admin.period.week") },
  { value: "month", label: t("admin.period.month") },
  { value: "all", label: t("admin.period.all") },
]);

const eventCounts = computed(() => {
  const counts: Record<string, number> = {};
  for (const event of events.value) {
    counts[event.event_name] = (counts[event.event_name] || 0) + 1;
  }
  return counts;
});

const totalEvents = computed(() => events.value.length);
const uniqueSessions = computed(() => new Set(events.value.map((event) => event.session_id)).size);
const addToCartCount = computed(() => eventCounts.value.add_to_cart || 0);
const ctaClicks = computed(() => eventCounts.value.cta_click || 0);

const topProducts = computed(() => {
  const counts = new Map<string, number>();
  for (const event of events.value) {
    if (!event.product_id) continue;
    if (!["product_open", "add_to_cart", "wishlist_toggle"].includes(event.event_name)) continue;
    counts.set(event.product_id, (counts.get(event.product_id) || 0) + 1);
  }
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
});

const setPeriod = async (period: AnalyticsPeriod) => {
  selectedPeriod.value = period;
  await fetchEvents(period);
};

const seedDemoData = async () => {
  seeding.value = true;
  seedError.value = null;
  seedMessage.value = null;

  try {
    const result = await $fetch<{
      insertedPromotions: number;
      insertedTestimonials: number;
      skippedPromotions: boolean;
      skippedTestimonials: boolean;
    }>("/api/admin/seed-home-data", {
      method: "POST",
    });

    seedMessage.value = t("admin.seedSummary", {
      promotions: result.insertedPromotions,
      promotionsSkipped: result.skippedPromotions ? t("admin.skippedExisting") : "",
      testimonials: result.insertedTestimonials,
      testimonialsSkipped: result.skippedTestimonials ? t("admin.skippedExisting") : "",
    });
  } catch (err: unknown) {
    seedError.value = err instanceof Error ? err.message : t("admin.seedFailed");
  } finally {
    seeding.value = false;
  }
};

onMounted(async () => {
  await fetchEvents(selectedPeriod.value);
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-3xl font-bold text-white">{{ t("admin.homeAnalyticsTitle") }}</h1>
      <p class="mt-1 text-slate-400">{{ t("admin.homeAnalyticsSubtitle") }}</p>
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
        <button
          class="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-200 transition hover:bg-emerald-500/20 disabled:opacity-60"
          :disabled="seeding"
          @click="seedDemoData"
        >
          {{ seeding ? t("admin.seeding") : t("admin.seedDemo") }}
        </button>
      </div>
      <p v-if="seedMessage" class="mt-3 text-sm text-emerald-300">{{ seedMessage }}</p>
      <p v-if="seedError" class="mt-1 text-sm text-red-400">{{ seedError }}</p>
    </div>

    <p v-if="error" class="text-sm text-red-400">{{ error }}</p>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <p class="text-xs uppercase tracking-wider text-slate-400">{{ t("admin.events") }}</p>
        <p class="mt-2 text-3xl font-black text-white">{{ totalEvents }}</p>
      </div>
      <div class="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <p class="text-xs uppercase tracking-wider text-slate-400">{{ t("admin.uniqueSessions") }}</p>
        <p class="mt-2 text-3xl font-black text-white">{{ uniqueSessions }}</p>
      </div>
      <div class="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <p class="text-xs uppercase tracking-wider text-slate-400">{{ t("admin.addToCart") }}</p>
        <p class="mt-2 text-3xl font-black text-white">{{ addToCartCount }}</p>
      </div>
      <div class="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <p class="text-xs uppercase tracking-wider text-slate-400">{{ t("admin.ctaClicks") }}</p>
        <p class="mt-2 text-3xl font-black text-white">{{ ctaClicks }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <section class="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 class="text-lg font-semibold text-white">{{ t("admin.eventBreakdown") }}</h2>
        <div v-if="loading" class="mt-3 space-y-2">
          <div v-for="i in 5" :key="i" class="h-8 animate-pulse rounded bg-slate-800" />
        </div>
        <div v-else-if="Object.keys(eventCounts).length" class="mt-3 space-y-2">
          <div
            v-for="(count, name) in eventCounts"
            :key="name"
            class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm"
          >
            <span class="text-slate-300">{{ name }}</span>
            <span class="font-semibold text-white">{{ count }}</span>
          </div>
        </div>
        <p v-else class="mt-3 text-sm text-slate-400">{{ t("admin.noEventData") }}</p>
      </section>

      <section class="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 class="text-lg font-semibold text-white">{{ t("admin.topProductsByInteraction") }}</h2>
        <div v-if="loading" class="mt-3 space-y-2">
          <div v-for="i in 5" :key="i" class="h-8 animate-pulse rounded bg-slate-800" />
        </div>
        <div v-else-if="topProducts.length" class="mt-3 space-y-2">
          <div
            v-for="[productId, count] in topProducts"
            :key="productId"
            class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm"
          >
            <span class="text-slate-300">{{ t("admin.productNumber", { id: productId }) }}</span>
            <span class="font-semibold text-white">{{ count }}</span>
          </div>
        </div>
        <p v-else class="mt-3 text-sm text-slate-400">{{ t("admin.noProductInteractions") }}</p>
      </section>
    </div>
  </div>
</template>
