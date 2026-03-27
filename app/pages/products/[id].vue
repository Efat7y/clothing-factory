<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { Heart } from "lucide-vue-next";

definePageMeta({ layout: "default" });

type Product = {
  id: string;
  name: string;
  price: number;
  category?: string | null;
  description?: string;
  image?: string | null;
  images?: string[];
  sizes?: string[];
};

const route = useRoute();
const { $supabase } = useNuxtApp();
const { addItem, openCart } = useCart();
const { has, toggle } = useWishlist();
const { t } = useSiteI18n();

const loading = ref(true);
const error = ref<string | null>(null);
const product = ref<Product | null>(null);
const activeIndex = ref(0);
const previewOpen = ref(false);

const selectedSize = ref("");
const quantity = ref(1);

const customer = ref("");
const customerPhone = ref("");
const customerEmail = ref("");
const ordering = ref(false);
const orderMessage = ref<string | null>(null);
const orderError = ref<string | null>(null);

const categoryLabelMap = computed<Record<string, string>>(() => ({
  mens: t("category.mens"),
  youth: t("category.youth"),
  womens: t("category.womens"),
  kids: t("category.kids"),
}));

const fetchProduct = async () => {
  try {
    const { data, error: fetchError } = await $supabase
      .from("products")
      .select("*")
      .eq("id", route.params.id as string)
      .single();

    if (fetchError || !data) {
      error.value = t("product.notFound");
      return;
    }

    product.value = data as Product;
    const parsedSizes = Array.isArray(product.value.sizes) ? product.value.sizes : [];
    selectedSize.value = parsedSizes[0] || "";
  } catch {
    error.value = t("product.loadFailed");
  } finally {
    loading.value = false;
  }
};

const galleryImages = computed(() => {
  if (!product.value) return [];

  const list = Array.isArray(product.value.images)
    ? product.value.images.filter(Boolean)
    : [];

  if (list.length) return list;
  if (product.value.image) return [product.value.image];
  return [];
});

const currentImage = computed(() => galleryImages.value[activeIndex.value] || "");
const hasMultipleImages = computed(() => galleryImages.value.length > 1);

const currentPrice = computed(() => Number(product.value?.price || 0));
const subtotal = computed(() => currentPrice.value * quantity.value);

const categoryLabel = computed(() => {
  const key = product.value?.category || "mens";
  return categoryLabelMap.value[key] || key;
});

const setImage = (index: number) => {
  activeIndex.value = index;
};

const nextImage = () => {
  if (!galleryImages.value.length) return;
  activeIndex.value = (activeIndex.value + 1) % galleryImages.value.length;
};

const prevImage = () => {
  if (!galleryImages.value.length) return;
  activeIndex.value =
    (activeIndex.value - 1 + galleryImages.value.length) % galleryImages.value.length;
};

const openPreview = () => {
  if (!currentImage.value) return;
  previewOpen.value = true;
};

const closePreview = () => {
  previewOpen.value = false;
};

const incrementQty = () => {
  quantity.value = Math.max(1, quantity.value + 1);
};

const decrementQty = () => {
  quantity.value = Math.max(1, quantity.value - 1);
};

const addToCart = () => {
  if (!product.value) return;

  addItem({
    id: product.value.id,
    name: product.value.name,
    price: product.value.price,
    quantity: Math.max(1, quantity.value),
    image: currentImage.value || product.value.image || null,
    size: selectedSize.value || undefined,
    category: categoryLabel.value,
  });
  openCart();
};

const toggleWishlist = () => {
  if (!product.value) return;

  toggle({
    id: product.value.id,
    name: product.value.name,
    price: product.value.price,
    category: product.value.category,
    image: currentImage.value || product.value.image || null,
  });
};

const normalizePhone = (value: string) => {
  const normalizedDigits = value
    .replace(/[\u0660-\u0669]/g, (char) => String(char.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (char) => String(char.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, "");

  if (normalizedDigits.startsWith("0020")) {
    return `0${normalizedDigits.slice(4)}`;
  }

  if (normalizedDigits.startsWith("20") && normalizedDigits.length === 12) {
    return `0${normalizedDigits.slice(2)}`;
  }

  if (normalizedDigits.startsWith("1") && normalizedDigits.length === 10) {
    return `0${normalizedDigits}`;
  }

  return normalizedDigits;
};

const placeOrder = async () => {
  if (!product.value) return;
  if (!selectedSize.value) {
    orderError.value = t("product.selectSize");
    return;
  }

  const normalizedPhone = normalizePhone(customerPhone.value);
  if (!customer.value.trim() || !normalizedPhone) {
    orderError.value = t("product.enterNamePhone");
    return;
  }

  ordering.value = true;
  orderError.value = null;
  orderMessage.value = null;

  const { error: insertError } = await $supabase.from("orders").insert({
    product_id: product.value.id,
    product_name: product.value.name,
    price: product.value.price,
    size: selectedSize.value,
    quantity: quantity.value,
    customer: customer.value.trim(),
    phone: normalizedPhone,
    email: customerEmail.value.trim().toLowerCase() || null,
    status: "pending",
    created_at: new Date().toISOString(),
  });

  ordering.value = false;

  if (insertError) {
    orderError.value = insertError.message;
    return;
  }

  orderMessage.value = t("product.orderSuccess");
  quantity.value = 1;
};

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    closePreview();
  }
  if (event.key === "ArrowRight") nextImage();
  if (event.key === "ArrowLeft") prevImage();
};

onMounted(fetchProduct);
onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <div class="mx-auto max-w-7xl px-6 py-12 text-slate-700 dark:text-slate-300">
    <div v-if="loading" class="skeleton h-96" />
    <div v-else-if="error">{{ error }}</div>

    <template v-else>
      <h1 class="mb-10 text-5xl font-black text-slate-950 dark:text-white">{{ t("product.details") }}</h1>

      <div class="grid gap-12 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <div class="relative">
            <img
              :src="currentImage"
              class="h-[520px] w-full cursor-zoom-in rounded-2xl object-contain"
              @click="openPreview"
            >

            <button
              v-if="hasMultipleImages"
              class="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 px-3 py-2 text-white hover:bg-black"
              @click="prevImage"
            >
              &lt;
            </button>
            <button
              v-if="hasMultipleImages"
              class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 px-3 py-2 text-white hover:bg-black"
              @click="nextImage"
            >
              &gt;
            </button>
          </div>

          <div v-if="hasMultipleImages" class="mt-8 flex flex-wrap items-center gap-8">
            <button
              v-for="(img, index) in galleryImages"
              :key="img + index"
              class="overflow-hidden border-b-2 pb-2 transition"
              :class="index === activeIndex ? 'border-blue-500' : 'border-transparent hover:border-slate-500'"
              @click="setImage(index)"
            >
              <img
                :src="img"
                class="h-20 w-20 rounded object-cover"
              >
            </button>
          </div>
        </div>

        <div class="space-y-5 pt-2">
          <h2 class="text-4xl font-black uppercase text-slate-950 dark:text-white">
            {{ product?.name }}
          </h2>

          <div class="flex items-center gap-3 text-sm">
            <span class="text-amber-500">* * * * *</span>
            <span>{{ t("product.stock") }}</span>
          </div>

          <p class="max-w-xl text-lg">
            {{ product?.description || t("product.noDescription") }}
          </p>

          <p>{{ t("product.brand") }}: <span class="text-blue-400">{{ categoryLabel }}</span></p>
          <p>{{ t("product.availability") }}: {{ t("product.inStock") }}</p>

          <p class="text-3xl">
            <span class="mr-2 text-xl text-slate-500 line-through">EGP {{ Math.round(currentPrice * 1.2) }}</span>
            {{ t("product.from") }} <span class="font-bold text-slate-100">EGP {{ currentPrice }}</span>
          </p>

          <div v-if="Array.isArray(product?.sizes) && product?.sizes.length" class="space-y-2">
            <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {{ t("product.chooseSize") }}
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="size in product?.sizes"
                :key="size"
                class="rounded-lg border px-3 py-2 text-sm transition"
                :class="selectedSize === size ? 'border-blue-500 bg-blue-500/20 text-white' : 'border-slate-700 text-slate-300 hover:border-slate-500'"
                @click="selectedSize = size"
              >
                {{ size }}
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <p class="text-3xl text-slate-950 dark:text-white">{{ t("product.quantity") }}</p>
            <div class="inline-flex items-center gap-6 rounded-full border border-slate-300 bg-white px-4 py-2 text-xl dark:border-slate-700 dark:bg-slate-900">
              <button class="font-bold" @click="decrementQty">-</button>
              <span class="min-w-6 text-center text-base font-semibold text-slate-950 dark:text-white">{{ quantity }}</span>
              <button class="font-bold" @click="incrementQty">+</button>
            </div>
            <p class="text-2xl">
              {{ t("product.subtotal") }}:
              <span class="font-semibold text-slate-100">EGP {{ subtotal }}</span>
            </p>
          </div>

          <button
            class="w-full rounded-xl bg-blue-600 px-5 py-4 text-2xl font-semibold text-white transition hover:bg-blue-500"
            @click="addToCart"
          >
            {{ t("product.addToCart") }}
          </button>

          <button
            class="flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition"
            :class="has(product?.id || '') ? 'border-red-500 bg-red-500/10 text-red-300 hover:bg-red-500/20' : 'border-slate-700 text-slate-200 hover:bg-slate-900'"
            @click="toggleWishlist"
          >
            <Heart :size="16" :fill="has(product?.id || '') ? 'currentColor' : 'none'" />
            {{ has(product?.id || '') ? t("product.removeWishlist") : t("product.addWishlist") }}
          </button>

          <div class="site-section space-y-3 rounded-2xl border p-4">
            <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">{{ t("product.placeOrder") }}</p>
            <input
              v-model="customer"
              :placeholder="t('product.name')"
              class="site-input w-full rounded-xl border px-3 py-2 outline-none transition focus:border-blue-500"
            >
            <input
              v-model="customerPhone"
              type="tel"
              :placeholder="t('product.phone')"
              class="site-input w-full rounded-xl border px-3 py-2 outline-none transition focus:border-blue-500"
            >
            <input
              v-model="customerEmail"
              type="email"
              :placeholder="t('product.emailOptionalIntl')"
              class="site-input w-full rounded-xl border px-3 py-2 outline-none transition focus:border-blue-500"
            >

            <button
              class="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              :disabled="ordering"
              @click="placeOrder"
            >
              {{ ordering ? t("product.placing") : t("product.orderNow") }}
            </button>

            <p v-if="orderError" class="text-sm text-red-400">{{ orderError }}</p>
            <p v-if="orderMessage" class="text-sm text-green-400">{{ orderMessage }}</p>
          </div>
        </div>
      </div>
    </template>

    <Transition name="fade">
      <div
        v-if="previewOpen"
        class="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm"
        @click.self="closePreview"
      >
        <button
          class="absolute right-6 top-6 rounded-xl bg-black/80 px-4 py-2 text-sm text-white ring-1 ring-slate-700 hover:bg-black"
          @click="closePreview"
        >
          {{ t("product.close") }}
        </button>

        <div class="flex h-full w-full items-center justify-center p-6">
          <img
            :src="currentImage"
            class="max-h-[92vh] max-w-[92vw] rounded-2xl object-contain ring-1 ring-slate-700"
          >
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.skeleton {
  @apply animate-pulse rounded-xl bg-slate-800;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
