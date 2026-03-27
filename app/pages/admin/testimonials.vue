<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useTestimonials } from "~/composables/useTestimonials";

definePageMeta({
  layout: "admin",
  middleware: ["admin-client"],
});

const { testimonials, loading, error, fetchTestimonials, addTestimonial, togglePublished, deleteTestimonial } = useTestimonials();
const { t } = useSiteI18n();

const saving = ref(false);
const submitError = ref<string | null>(null);

const form = reactive({
  customer_name: "",
  quote: "",
  rating: 5,
  is_published: true,
});

const resetForm = () => {
  form.customer_name = "";
  form.quote = "";
  form.rating = 5;
  form.is_published = true;
};

const handleSubmit = async () => {
  if (!form.customer_name.trim() || !form.quote.trim()) return;

  saving.value = true;
  submitError.value = null;

  try {
    await addTestimonial({
      customer_name: form.customer_name,
      quote: form.quote,
      rating: form.rating,
      is_published: form.is_published,
    });
    resetForm();
    await fetchTestimonials();
  } catch (submitErr: unknown) {
    submitError.value = submitErr instanceof Error ? submitErr.message : t("admin.addTestimonialFailed");
  } finally {
    saving.value = false;
  }
};

const handleToggle = async (id: string, isPublished: boolean) => {
  await togglePublished(id, isPublished);
  await fetchTestimonials();
};

const handleDelete = async (id: string) => {
  await deleteTestimonial(id);
  await fetchTestimonials();
};

onMounted(fetchTestimonials);
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-3xl font-bold text-slate-950 dark:text-white">{{ t("admin.testimonialsTitle") }}</h1>
      <p class="mt-1 text-slate-500 dark:text-slate-400">{{ t("admin.testimonialsSubtitle") }}</p>
    </div>

    <div class="admin-panel rounded-[1.75rem] border p-6">
      <h2 class="text-lg font-semibold text-slate-950 dark:text-white">{{ t("admin.addTestimonial") }}</h2>
      <div class="mt-4 grid gap-3 md:grid-cols-2">
        <input v-model="form.customer_name" :placeholder="t('admin.customerName')" class="admin-form-field px-4 py-3 outline-none transition">
        <input v-model.number="form.rating" type="number" min="1" max="5" class="admin-form-field px-4 py-3 outline-none transition">
        <textarea v-model="form.quote" :placeholder="t('admin.customerReview')" class="admin-form-field min-h-24 px-4 py-3 outline-none transition md:col-span-2" />
        <label class="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input v-model="form.is_published" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-700">
          {{ t("admin.published") }}
        </label>
      </div>

      <button
        class="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
        :disabled="saving"
        @click="handleSubmit"
      >
        {{ saving ? t("admin.saving") : t("admin.addTestimonial") }}
      </button>

      <p v-if="submitError" class="mt-3 text-sm text-red-500 dark:text-red-300">{{ submitError }}</p>
      <p v-if="error" class="mt-3 text-sm text-red-500 dark:text-red-300">{{ error }}</p>
    </div>

    <div v-if="loading" class="grid gap-3">
      <div v-for="i in 4" :key="i" class="h-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="item in testimonials"
        :key="item.id"
        class="admin-panel rounded-2xl border p-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="font-semibold text-slate-950 dark:text-white">{{ item.customer_name }}</p>
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
              "{{ item.quote }}"
            </p>
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-500">
              {{ t("admin.rating") }}: {{ item.rating }} / 5
            </p>
          </div>
          <div class="flex gap-2">
            <button
              class="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
              @click="handleToggle(item.id, Boolean(item.is_published))"
            >
              {{ item.is_published ? t("admin.unpublish") : t("admin.publish") }}
            </button>
            <button
              class="rounded-lg bg-red-500/10 px-3 py-1.5 text-sm text-red-300 transition hover:bg-red-500/20"
              @click="handleDelete(item.id)"
            >
              {{ t("admin.delete") }}
            </button>
          </div>
        </div>
      </article>
      <p v-if="testimonials.length === 0" class="text-sm text-slate-500 dark:text-slate-400">
        {{ t("admin.noTestimonials") }}
      </p>
    </div>
  </div>
</template>
