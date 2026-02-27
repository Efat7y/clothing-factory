<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useTestimonials } from "~/composables/useTestimonials";

definePageMeta({
  layout: "admin",
  middleware: ["admin-client"],
});

const { testimonials, loading, error, fetchTestimonials, addTestimonial, togglePublished, deleteTestimonial } = useTestimonials();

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
    submitError.value = submitErr instanceof Error ? submitErr.message : "Failed to add testimonial";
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
      <h1 class="text-3xl font-bold text-white">Testimonials</h1>
      <p class="mt-1 text-slate-400">Manage customer reviews shown on homepage.</p>
    </div>

    <div class="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 class="text-lg font-semibold text-white">Add Testimonial</h2>
      <div class="mt-4 grid gap-3 md:grid-cols-2">
        <input v-model="form.customer_name" placeholder="Customer name" class="field">
        <input v-model.number="form.rating" type="number" min="1" max="5" class="field">
        <textarea v-model="form.quote" placeholder="Customer review..." class="field min-h-24 md:col-span-2" />
        <label class="flex items-center gap-2 text-sm text-slate-300">
          <input v-model="form.is_published" type="checkbox">
          Published
        </label>
      </div>

      <button
        class="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
        :disabled="saving"
        @click="handleSubmit"
      >
        {{ saving ? "Saving..." : "Add Testimonial" }}
      </button>

      <p v-if="submitError" class="mt-3 text-sm text-red-400">{{ submitError }}</p>
      <p v-if="error" class="mt-3 text-sm text-red-400">{{ error }}</p>
    </div>

    <div v-if="loading" class="grid gap-3">
      <div v-for="i in 4" :key="i" class="h-20 animate-pulse rounded-xl bg-slate-800" />
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="item in testimonials"
        :key="item.id"
        class="rounded-2xl border border-slate-800 bg-slate-900 p-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="font-semibold text-white">{{ item.customer_name }}</p>
            <p class="mt-1 text-sm text-slate-300">
              "{{ item.quote }}"
            </p>
            <p class="mt-1 text-xs text-slate-500">
              Rating: {{ item.rating }} / 5
            </p>
          </div>
          <div class="flex gap-2">
            <button
              class="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-200 transition hover:border-slate-500"
              @click="handleToggle(item.id, Boolean(item.is_published))"
            >
              {{ item.is_published ? "Unpublish" : "Publish" }}
            </button>
            <button
              class="rounded-lg bg-red-500/10 px-3 py-1.5 text-sm text-red-300 transition hover:bg-red-500/20"
              @click="handleDelete(item.id)"
            >
              Delete
            </button>
          </div>
        </div>
      </article>
      <p v-if="testimonials.length === 0" class="text-sm text-slate-400">
        No testimonials yet.
      </p>
    </div>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.field {
  @apply rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none transition focus:border-blue-500;
}
</style>
