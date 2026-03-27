<script setup lang="ts">
import { computed, reactive, ref } from "vue";

const {
  items,
  isOpen,
  itemCount,
  subtotal,
  updateQuantity,
  removeItem,
  clear,
  closeCart,
} = useCart();
const { t } = useSiteI18n();

const checkoutLoading = ref(false);
const checkoutError = ref<string | null>(null);
const checkoutMessage = ref<string | null>(null);

const checkoutForm = reactive({
  customer: "",
  phone: "",
  email: "",
});

const increase = (id: string, size: string | undefined, quantity: number) => {
  updateQuantity(id, size, quantity + 1);
};

const decrease = (id: string, size: string | undefined, quantity: number) => {
  updateQuantity(id, size, Math.max(1, quantity - 1));
};

const checkout = async () => {
  if (!items.value.length) return;

  checkoutLoading.value = true;
  checkoutError.value = null;
  checkoutMessage.value = null;

  try {
    await $fetch("/api/orders/checkout", {
      method: "POST",
      body: {
        customer: checkoutForm.customer,
        phone: checkoutForm.phone,
        email: checkoutForm.email.trim().toLowerCase() || null,
        items: items.value.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          size: item.size || null,
        })),
      },
    });

    const query: Record<string, string> = {
      phone: checkoutForm.phone.trim(),
    };

    if (checkoutForm.email.trim()) {
      query.email = checkoutForm.email.trim().toLowerCase();
    }

    checkoutMessage.value = t("cart.success");
    clear();
    closeCart();
    await navigateTo({ path: "/orders", query });
  } catch (error: unknown) {
    const message = (error as { data?: { statusMessage?: string } })?.data?.statusMessage;
    checkoutError.value = message || (error instanceof Error ? error.message : t("cart.failed"));
  }

  checkoutLoading.value = false;
};

const itemCountLabel = computed(() => {
  const [singular, plural] = t("cart.itemsCount", { count: itemCount.value }).split(" | ");
  return itemCount.value === 1 ? singular : plural;
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[110] bg-black/45"
      @click.self="closeCart"
    >
      <aside class="ml-auto flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-slate-50 p-6 text-slate-700 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <div class="mb-4 flex items-start justify-between">
          <div>
            <h3 class="text-2xl font-black uppercase text-slate-950 dark:text-white">Shopping Cart</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">
              {{ itemCountLabel }}
            </p>
          </div>
          <button
            class="text-3xl leading-none text-slate-400 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            :aria-label="t('cart.close')"
            @click="closeCart"
          >
            x
          </button>
        </div>

        <div v-if="!items.length" class="site-section rounded-2xl border p-5 text-sm text-slate-500 dark:text-slate-400">
          {{ t("cart.empty") }}
        </div>

        <div v-else class="space-y-3 overflow-y-auto pr-1">
          <article
            v-for="item in items"
            :key="`${item.id}-${item.size || 'default'}`"
            class="site-section rounded-2xl border p-4"
          >
            <div class="flex gap-3">
              <img
                v-if="item.image"
                :src="item.image"
                class="h-20 w-16 rounded-lg border border-slate-300 object-cover dark:border-slate-700"
              >
              <div
                v-else
                class="flex h-20 w-16 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
              >
                N/A
              </div>

              <div class="flex-1 space-y-1">
                <p class="line-clamp-1 font-semibold text-slate-950 dark:text-white">{{ item.name }}</p>
                <p v-if="item.category" class="text-xs text-blue-400">
                  {{ item.category }}
                </p>
                <p v-if="item.size" class="text-xs text-slate-500 dark:text-slate-400">{{ t("cart.size", { size: item.size }) }}</p>
                <p class="text-sm text-slate-700 dark:text-slate-200">
                  EGP {{ item.price * item.quantity }}
                </p>
              </div>
            </div>

            <div class="mt-3 flex items-center justify-between">
              <div class="inline-flex items-center gap-4 rounded-full border border-slate-300 bg-white px-3 py-1 dark:border-slate-700 dark:bg-slate-950">
                <button class="font-bold" @click="decrease(item.id, item.size, item.quantity)">-</button>
                <span class="min-w-5 text-center text-sm">{{ item.quantity }}</span>
                <button class="font-bold" @click="increase(item.id, item.size, item.quantity)">+</button>
              </div>

              <button
                class="rounded-lg bg-red-500/15 px-3 py-1 text-xs text-red-300 transition hover:bg-red-500/25"
                @click="removeItem(item.id, item.size)"
              >
                {{ t("cart.remove") }}
              </button>
            </div>
          </article>
        </div>

        <div class="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div class="grid gap-2">
            <input
              v-model="checkoutForm.customer"
              type="text"
              :placeholder="t('cart.name')"
              class="site-input w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-blue-500"
            >
            <input
              v-model="checkoutForm.phone"
              type="tel"
              :placeholder="t('cart.phone')"
              class="site-input w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-blue-500"
            >
            <input
              v-model="checkoutForm.email"
              type="email"
              :placeholder="t('cart.emailOptional')"
              class="site-input w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-blue-500"
            >
          </div>

          <div class="flex items-center justify-between text-sm">
            <span class="text-slate-500 dark:text-slate-400">{{ t("cart.subtotal") }}</span>
            <span class="font-semibold text-slate-950 dark:text-white">EGP {{ subtotal }}</span>
          </div>

          <p v-if="checkoutError" class="text-xs text-red-400">
            {{ checkoutError }}
          </p>
          <p v-if="checkoutMessage" class="text-xs text-green-400">
            {{ checkoutMessage }}
          </p>

          <div class="grid grid-cols-2 gap-2">
            <button
              class="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
              @click="clear"
            >
              {{ t("cart.clear") }}
            </button>
            <NuxtLink
              to="/orders"
              class="rounded-xl bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-blue-500"
              @click="closeCart"
            >
              {{ t("cart.viewOrders") }}
            </NuxtLink>
          </div>

          <button
            class="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
            :disabled="checkoutLoading || !items.length"
            @click="checkout"
          >
            {{ checkoutLoading ? t("cart.placing") : t("cart.checkout") }}
          </button>
        </div>
      </aside>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
