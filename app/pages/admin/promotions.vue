<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { usePromotions } from "~/composables/usePromotions";

definePageMeta({
  layout: "admin",
  middleware: ["admin-client"],
});

const {
  promotions,
  loading,
  error,
  fetchPromotions,
  addPromotion,
  toggleActive,
  deletePromotion,
} = usePromotions();
const { t } = useSiteI18n();

const saving = ref(false);
const submitError = ref<string | null>(null);

const form = reactive({
  title: "",
  subtitle: "",
  discount_percent: 10,
  cta_label: "Explore Deals",
  cta_link: "/products",
  starts_at: "",
  ends_at: "",
  is_active: true,
});

const resetForm = () => {
  form.title = "";
  form.subtitle = "";
  form.discount_percent = 10;
  form.cta_label = "Explore Deals";
  form.cta_link = "/products";
  form.starts_at = "";
  form.ends_at = "";
  form.is_active = true;
};

const handleSubmit = async () => {
  if (!form.title.trim()) return;

  saving.value = true;
  submitError.value = null;

  try {
    await addPromotion({
      title: form.title,
      subtitle: form.subtitle,
      discount_percent: form.discount_percent,
      cta_label: form.cta_label,
      cta_link: form.cta_link,
      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
      is_active: form.is_active,
    });

    resetForm();
    await fetchPromotions();
  } catch (submitErr: unknown) {
    submitError.value =
      submitErr instanceof Error
        ? submitErr.message
        : t("admin.addPromotionFailed");
  } finally {
    saving.value = false;
  }
};

const handleToggle = async (id: string, isActive: boolean) => {
  await toggleActive(id, isActive);
  await fetchPromotions();
};

const handleDelete = async (id: string) => {
  await deletePromotion(id);
  await fetchPromotions();
};

onMounted(fetchPromotions);
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-3xl font-bold text-slate-950 dark:text-white">
        {{ t("admin.promotionsTitle") }}
      </h1>
      <p class="mt-1 text-slate-500 dark:text-slate-400">
        {{ t("admin.promotionsSubtitle") }}
      </p>
    </div>

    <div class="admin-panel rounded-[1.75rem] border p-6">
      <h2 class="text-lg font-semibold text-slate-950 dark:text-white">
        {{ t("admin.addPromotion") }}
      </h2>

      <div class="mt-4 grid gap-3 md:grid-cols-2">
        <input
          v-model="form.title"
          :placeholder="t('admin.promotionTitle')"
          class="admin-form-field px-4 py-3 outline-none transition"
        >
        <input
          v-model="form.subtitle"
          :placeholder="t('admin.promotionSubtitle')"
          class="admin-form-field px-4 py-3 outline-none transition"
        >
        <input
          v-model.number="form.discount_percent"
          type="number"
          min="0"
          max="90"
          :placeholder="t('admin.discount')"
          class="admin-form-field px-4 py-3 outline-none transition"
        >
        <input
          v-model="form.cta_label"
          :placeholder="t('admin.ctaLabel')"
          class="admin-form-field px-4 py-3 outline-none transition"
        >
        <input
          v-model="form.cta_link"
          placeholder="/products"
          class="admin-form-field px-4 py-3 outline-none transition"
        >
        <label class="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input
            v-model="form.is_active"
            type="checkbox"
            class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-700"
          >
          {{ t("admin.active") }}
        </label>
        <input
          v-model="form.starts_at"
          type="datetime-local"
          class="admin-form-field px-4 py-3 outline-none transition"
        >
        <input
          v-model="form.ends_at"
          type="datetime-local"
          class="admin-form-field px-4 py-3 outline-none transition"
        >
      </div>

      <button
        class="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
        :disabled="saving"
        @click="handleSubmit"
      >
        {{ saving ? t("admin.saving") : t("admin.addPromotion") }}
      </button>

      <p
        v-if="submitError"
        class="mt-3 text-sm text-red-500 dark:text-red-300"
      >
        {{ submitError }}
      </p>
      <p
        v-if="error"
        class="mt-3 text-sm text-red-500 dark:text-red-300"
      >
        {{ error }}
      </p>
    </div>

    <div v-if="loading" class="grid gap-3">
      <div
        v-for="i in 4"
        :key="i"
        class="h-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
      />
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="promotion in promotions"
        :key="promotion.id"
        class="admin-panel rounded-2xl border p-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="font-semibold text-slate-950 dark:text-white">
              {{ promotion.title }}
            </p>
            <p class="text-sm text-slate-600 dark:text-slate-400">
              {{ promotion.subtitle || "-" }}
            </p>
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-500">
              {{ promotion.discount_percent || 0 }}% |
              {{ promotion.starts_at || "-" }} ->
              {{ promotion.ends_at || "-" }}
            </p>
          </div>

          <div class="flex gap-2">
            <button
              class="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
              @click="handleToggle(promotion.id, Boolean(promotion.is_active))"
            >
              {{ promotion.is_active ? t("admin.deactivate") : t("admin.activate") }}
            </button>
            <button
              class="rounded-lg bg-red-500/10 px-3 py-1.5 text-sm text-red-300 transition hover:bg-red-500/20"
              @click="handleDelete(promotion.id)"
            >
              {{ t("admin.delete") }}
            </button>
          </div>
        </div>
      </article>

      <p
        v-if="promotions.length === 0"
        class="text-sm text-slate-500 dark:text-slate-400"
      >
        {{ t("admin.noPromotions") }}
      </p>
    </div>
  </div>
</template>
