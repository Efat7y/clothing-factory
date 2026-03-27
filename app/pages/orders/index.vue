<script setup lang="ts">
import { watch } from "vue";

definePageMeta({ layout: "default" });

type Order = {
  id: string;
  product_id?: string;
  product_name?: string;
  size?: string;
  quantity?: number;
  price?: number;
  status?: string;
  created_at?: string;
  customer?: string;
  phone?: string;
  email?: string;
  notes?: string | null;
};

type OrderEditForm = {
  customer: string;
  phone: string;
  email: string;
  size: string;
  quantity: number;
  notes: string;
};

const phone = ref("");
const email = ref("");
const route = useRoute();
const { t } = useSiteI18n();
const loading = ref(false);
const error = ref<string | null>(null);
const orders = ref<Order[]>([]);

const selectedOrderId = ref<string | null>(null);
const savingOrderId = ref<string | null>(null);
const cancellingOrderId = ref<string | null>(null);
const orderActionMessage = ref<string | null>(null);

const orderForm = reactive<OrderEditForm>({
  customer: "",
  phone: "",
  email: "",
  size: "",
  quantity: 1,
  notes: "",
});

const selectedOrder = computed(() =>
  orders.value.find((order) => order.id === selectedOrderId.value) ?? null,
);

const isPendingOrder = (order: Order | null) => (order?.status ?? "pending") === "pending";
const getLookupCredentials = () => ({
  lookupPhone: phone.value.trim(),
  lookupEmail: normalizeEmail(email.value) || undefined,
});
const resolveErrorMessage = (err: unknown, fallback: string) => {
  const messageFromApi = (err as { data?: { statusMessage?: string } })?.data?.statusMessage;
  if (messageFromApi) return messageFromApi;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
};
const normalizeEmail = (value?: string | null) => (value || "").trim().toLowerCase();

const resetFormFromOrder = (order: Order) => {
  orderForm.customer = order.customer ?? "";
  orderForm.phone = order.phone ?? "";
  orderForm.email = order.email ?? "";
  orderForm.size = order.size ?? "";
  orderForm.quantity = Math.max(1, Number(order.quantity ?? 1));
  orderForm.notes = (order.notes ?? "") as string;
};

const selectOrder = (order: Order) => {
  selectedOrderId.value = order.id;
  orderActionMessage.value = null;
  resetFormFromOrder(order);
};

const fetchOrders = async () => {
  if (!phone.value.trim()) return;

  loading.value = true;
  error.value = null;
  orderActionMessage.value = null;

  try {
    // Always query by phone only to keep lookup stable across backend versions.
    const data = await $fetch<Order[]>("/api/orders", {
      query: {
        phone: phone.value.trim(),
      },
    });

    let resolvedOrders = data ?? [];

    // Optional client-side email narrowing.
    if (email.value.trim()) {
      const wantedEmail = normalizeEmail(email.value);
      resolvedOrders = resolvedOrders.filter((order) => {
        return normalizeEmail(order.email) === wantedEmail;
      });
    }

    orders.value = resolvedOrders;

    if (!orders.value.length) {
      selectedOrderId.value = null;
    } else if (selectedOrderId.value) {
      const selectedStillExists = orders.value.some((order) => order.id === selectedOrderId.value);
      if (!selectedStillExists) {
        selectedOrderId.value = orders.value[0]?.id ?? null;
      }
    }
  } catch (fetchError) {
    error.value = resolveErrorMessage(fetchError, "Failed to fetch orders.");
    orders.value = [];
    selectedOrderId.value = null;
  }

  loading.value = false;
};

const syncUpdatedOrder = (updated: Order) => {
  orders.value = orders.value.map((order) => (order.id === updated.id ? { ...order, ...updated } : order));
  if (selectedOrderId.value === updated.id) {
    resetFormFromOrder({ ...selectedOrder.value, ...updated } as Order);
  }
};

const saveOrderChanges = async () => {
  if (!selectedOrder.value) return;

  if (!orderForm.customer.trim() || !orderForm.phone.trim()) {
    error.value = t("orders.namePhoneRequired");
    return;
  }

  savingOrderId.value = selectedOrder.value.id;
  error.value = null;
  orderActionMessage.value = null;

  try {
    const updatedOrder = await $fetch<Order>(`/api/orders/${selectedOrder.value.id}`, {
      method: "PATCH",
      body: {
        ...getLookupCredentials(),
        customer: orderForm.customer.trim(),
        phone: orderForm.phone.trim(),
        email: orderForm.email.trim() || null,
        size: orderForm.size.trim() || null,
        quantity: Math.max(1, Number(orderForm.quantity || 1)),
        notes: orderForm.notes.trim() || null,
      },
    });

    syncUpdatedOrder(updatedOrder);
    orderActionMessage.value = t("orders.updated");
  } catch (updateError) {
    error.value = resolveErrorMessage(updateError, "Failed to update order.");
    savingOrderId.value = null;
    return;
  }
  savingOrderId.value = null;
};

const increaseQuantity = () => {
  orderForm.quantity = Math.max(1, Number(orderForm.quantity || 1) + 1);
};

const cancelOrder = async () => {
  if (!selectedOrder.value) return;

  cancellingOrderId.value = selectedOrder.value.id;
  error.value = null;
  orderActionMessage.value = null;

  try {
    const cancelledOrder = await $fetch<Order>(`/api/orders/${selectedOrder.value.id}/cancel`, {
      method: "POST",
      body: getLookupCredentials(),
    });

    syncUpdatedOrder(cancelledOrder);
    orderActionMessage.value = t("orders.cancelled");
  } catch (cancelError) {
    error.value = resolveErrorMessage(cancelError, "Failed to cancel order.");
    cancellingOrderId.value = null;
    return;
  }
  cancellingOrderId.value = null;
};

watch(
  () => [route.query.phone, route.query.email],
  async ([nextPhone, nextEmail]) => {
    const queryPhone = String(nextPhone || "").trim();
    const queryEmail = String(nextEmail || "").trim();

    if (!queryPhone) return;

    phone.value = queryPhone;
    email.value = queryEmail;
    await fetchOrders();
  },
  { immediate: true },
);
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-8 px-6 py-12">
    <div>
      <h1 class="text-3xl font-bold text-slate-950 dark:text-white">{{ t("orders.title") }}</h1>
      <p class="mt-1 text-slate-500 dark:text-slate-400">
        {{ t("orders.subtitle") }}
      </p>
    </div>

    <form class="flex flex-col gap-3 md:flex-row" @submit.prevent="fetchOrders">
      <input
        v-model="phone"
        type="tel"
        required
        :placeholder="t('orders.phone')"
        class="site-input flex-1 rounded-xl border px-4 py-3"
      >
      <input
        v-model="email"
        type="email"
        :placeholder="t('orders.emailOptional')"
        class="site-input flex-1 rounded-xl border px-4 py-3"
      >
      <button
        class="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-500"
      >
        {{ t("orders.search") }}
      </button>
    </form>

    <p v-if="error" class="text-sm text-red-500 dark:text-red-400">
      {{ error }}
    </p>

    <p v-if="orderActionMessage" class="text-sm text-green-600 dark:text-green-400">
      {{ orderActionMessage }}
    </p>

    <div v-if="loading" class="space-y-3">
      <div
        v-for="i in 4"
        :key="i"
        class="h-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
      />
    </div>

    <div
      v-else-if="orders.length === 0 && phone"
      class="site-section rounded-2xl border p-6 text-slate-500 dark:text-slate-400"
    >
      {{ t("orders.none") }}
    </div>

    <div v-else class="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div class="space-y-3">
        <button
          v-for="order in orders"
          :key="order.id"
          class="site-section w-full rounded-2xl border p-4 text-left transition hover:border-slate-400 dark:hover:border-slate-600"
          :class="selectedOrderId === order.id ? 'ring-1 ring-blue-500' : ''"
          @click="selectOrder(order)"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="font-semibold text-slate-950 dark:text-white">
                {{ order.product_name || t("orders.productFallback") }}
              </p>
              <p class="text-sm text-slate-500 dark:text-slate-400">
                {{ t("orders.size") }}: {{ order.size || "-" }} | {{ t("orders.quantity") }}: {{ order.quantity || 1 }}
              </p>
              <p class="text-xs text-slate-500">
                {{ order.customer || t("orders.customerFallback") }} | {{ order.phone || "-" }}
              </p>
            </div>

            <div class="text-right">
              <p class="font-semibold text-blue-400">
                EGP {{ order.price ?? "-" }}
              </p>
              <p class="text-sm" :class="(order.status || 'pending') === 'cancelled' ? 'text-red-400' : 'text-slate-400'">
                {{ order.status || t("orders.pending") }}
              </p>
            </div>
          </div>
        </button>
      </div>

      <div v-if="selectedOrder" class="site-section rounded-2xl border p-5">
        <h2 class="text-xl font-semibold text-slate-950 dark:text-white">{{ t("orders.details") }}</h2>
        <p class="mt-1 text-xs text-slate-500">
          {{ t("orders.orderId") }}: {{ selectedOrder.id }}
        </p>

        <div class="mt-5 space-y-3">
          <div>
            <label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t("orders.customerName") }}</label>
            <input
              v-model="orderForm.customer"
              type="text"
              class="site-input w-full rounded-xl border px-3 py-2"
              :disabled="!isPendingOrder(selectedOrder)"
            >
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t("orders.phoneLabel") }}</label>
            <input
              v-model="orderForm.phone"
              type="tel"
              class="site-input w-full rounded-xl border px-3 py-2"
              :disabled="!isPendingOrder(selectedOrder)"
            >
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t("orders.emailLabel") }}</label>
            <input
              v-model="orderForm.email"
              type="email"
              class="site-input w-full rounded-xl border px-3 py-2"
              :disabled="!isPendingOrder(selectedOrder)"
            >
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t("orders.size") }}</label>
              <input
                v-model="orderForm.size"
                type="text"
                class="site-input w-full rounded-xl border px-3 py-2"
                :disabled="!isPendingOrder(selectedOrder)"
              >
            </div>
            <div>
              <label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t("orders.quantity") }}</label>
              <div class="flex gap-2">
                <input
                  v-model.number="orderForm.quantity"
                  type="number"
                  min="1"
                  class="site-input w-full rounded-xl border px-3 py-2"
                  :disabled="!isPendingOrder(selectedOrder)"
                >
                <button
                  class="rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  :disabled="!isPendingOrder(selectedOrder)"
                  @click="increaseQuantity"
                >
                  +1
                </button>
              </div>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t("orders.notes") }}</label>
            <textarea
              v-model="orderForm.notes"
              rows="3"
              class="site-input w-full rounded-xl border px-3 py-2"
              :placeholder="t('orders.notesPlaceholder')"
              :disabled="!isPendingOrder(selectedOrder)"
            />
          </div>

          <div class="flex flex-wrap gap-2 pt-2">
            <button
              class="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              :disabled="!isPendingOrder(selectedOrder) || savingOrderId === selectedOrder.id"
              @click="saveOrderChanges"
            >
              {{ savingOrderId === selectedOrder.id ? t("orders.saving") : t("orders.save") }}
            </button>

            <button
              class="rounded-xl bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/30 disabled:opacity-60"
              :disabled="!isPendingOrder(selectedOrder) || cancellingOrderId === selectedOrder.id"
              @click="cancelOrder"
            >
              {{ cancellingOrderId === selectedOrder.id ? t("orders.cancelling") : t("orders.cancel") }}
            </button>
          </div>

        </div>
      </div>

      <div v-else class="site-section rounded-2xl border p-5 text-slate-500 dark:text-slate-400">
        {{ t("orders.select") }}
      </div>
    </div>
  </div>
</template>
