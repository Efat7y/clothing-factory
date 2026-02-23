<script setup lang="ts">
import { reactive, ref } from "vue";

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

    checkoutMessage.value = "Order created successfully.";
    clear();
    closeCart();
    await navigateTo({ path: "/orders", query });
  } catch (error: unknown) {
    const message = (error as { data?: { statusMessage?: string } })?.data?.statusMessage;
    checkoutError.value = message || (error instanceof Error ? error.message : "Checkout failed.");
  }

  checkoutLoading.value = false;
};
</script>

<template>
  <Transition name="fade">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[110] bg-black/45"
      @click.self="closeCart"
    >
      <aside class="ml-auto flex h-full w-full max-w-xl flex-col border-l border-slate-800 bg-slate-950 p-6 text-slate-200 shadow-2xl">
        <div class="mb-4 flex items-start justify-between">
          <div>
            <h3 class="text-2xl font-black uppercase text-white">Shopping Cart</h3>
            <p class="text-sm text-slate-400">
              {{ itemCount }} item{{ itemCount === 1 ? "" : "s" }}
            </p>
          </div>
          <button
            class="text-3xl leading-none text-slate-300 transition hover:text-white"
            aria-label="Close cart"
            @click="closeCart"
          >
            x
          </button>
        </div>

        <div v-if="!items.length" class="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">
          Your cart is empty.
        </div>

        <div v-else class="space-y-3 overflow-y-auto pr-1">
          <article
            v-for="item in items"
            :key="`${item.id}-${item.size || 'default'}`"
            class="rounded-2xl border border-slate-800 bg-slate-900 p-4"
          >
            <div class="flex gap-3">
              <img
                v-if="item.image"
                :src="item.image"
                class="h-20 w-16 rounded-lg border border-slate-700 object-cover"
              >
              <div
                v-else
                class="flex h-20 w-16 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-500"
              >
                N/A
              </div>

              <div class="flex-1 space-y-1">
                <p class="line-clamp-1 font-semibold text-white">{{ item.name }}</p>
                <p v-if="item.category" class="text-xs text-blue-400">
                  {{ item.category }}
                </p>
                <p v-if="item.size" class="text-xs text-slate-400">Size: {{ item.size }}</p>
                <p class="text-sm text-slate-200">
                  EGP {{ item.price * item.quantity }}
                </p>
              </div>
            </div>

            <div class="mt-3 flex items-center justify-between">
              <div class="inline-flex items-center gap-4 rounded-full border border-slate-700 bg-slate-950 px-3 py-1">
                <button class="font-bold" @click="decrease(item.id, item.size, item.quantity)">-</button>
                <span class="min-w-5 text-center text-sm">{{ item.quantity }}</span>
                <button class="font-bold" @click="increase(item.id, item.size, item.quantity)">+</button>
              </div>

              <button
                class="rounded-lg bg-red-500/15 px-3 py-1 text-xs text-red-300 transition hover:bg-red-500/25"
                @click="removeItem(item.id, item.size)"
              >
                Remove
              </button>
            </div>
          </article>
        </div>

        <div class="mt-5 space-y-3 border-t border-slate-800 pt-4">
          <div class="grid gap-2">
            <input
              v-model="checkoutForm.customer"
              type="text"
              placeholder="Your name"
              class="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-blue-500"
            >
            <input
              v-model="checkoutForm.phone"
              type="tel"
              placeholder="Phone number"
              class="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-blue-500"
            >
            <input
              v-model="checkoutForm.email"
              type="email"
              placeholder="Email (optional)"
              class="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-blue-500"
            >
          </div>

          <div class="flex items-center justify-between text-sm">
            <span class="text-slate-400">Subtotal</span>
            <span class="font-semibold text-white">EGP {{ subtotal }}</span>
          </div>

          <p v-if="checkoutError" class="text-xs text-red-400">
            {{ checkoutError }}
          </p>
          <p v-if="checkoutMessage" class="text-xs text-green-400">
            {{ checkoutMessage }}
          </p>

          <div class="grid grid-cols-2 gap-2">
            <button
              class="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-900"
              @click="clear"
            >
              Clear
            </button>
            <NuxtLink
              to="/orders"
              class="rounded-xl bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-blue-500"
              @click="closeCart"
            >
              View Orders
            </NuxtLink>
          </div>

          <button
            class="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
            :disabled="checkoutLoading || !items.length"
            @click="checkout"
          >
            {{ checkoutLoading ? "Placing..." : "Checkout" }}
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
