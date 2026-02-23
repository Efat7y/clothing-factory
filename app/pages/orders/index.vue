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
  addons?: string[] | null;
  addon_selections?: string[] | null;
};

type OrderEditForm = {
  customer: string;
  phone: string;
  email: string;
  size: string;
  quantity: number;
  notes: string;
  addons: string[];
};

const phone = ref("");
const email = ref("");
const route = useRoute();
const loading = ref(false);
const error = ref<string | null>(null);
const orders = ref<Order[]>([]);

const selectedOrderId = ref<string | null>(null);
const savingOrderId = ref<string | null>(null);
const cancellingOrderId = ref<string | null>(null);
const orderActionMessage = ref<string | null>(null);

const addonOptions = [
  "Gift wrap",
  "Priority delivery",
  "Custom message card",
  "Extra packaging",
  "Try-before-delivery note",
];

const orderForm = reactive<OrderEditForm>({
  customer: "",
  phone: "",
  email: "",
  size: "",
  quantity: 1,
  notes: "",
  addons: [],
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

  const existingAddons = Array.isArray(order.addons)
    ? order.addons
    : Array.isArray(order.addon_selections)
      ? order.addon_selections
      : [];

  orderForm.addons = existingAddons.filter((item): item is string => typeof item === "string");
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
    error.value = "Name and phone are required.";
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
        addons: orderForm.addons,
      },
    });

    syncUpdatedOrder(updatedOrder);
    orderActionMessage.value = "Order updated successfully.";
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
    orderActionMessage.value = "Order cancelled.";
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
      <h1 class="text-3xl font-bold text-white">Your Orders</h1>
      <p class="mt-1 text-slate-400">
        Enter your phone number to view and manage your orders.
      </p>
    </div>

    <form class="flex flex-col gap-3 md:flex-row" @submit.prevent="fetchOrders">
      <input
        v-model="phone"
        type="tel"
        required
        placeholder="Phone number"
        class="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white"
      >
      <input
        v-model="email"
        type="email"
        placeholder="Email (optional)"
        class="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white"
      >
      <button
        class="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-500"
      >
        Search
      </button>
    </form>

    <p v-if="error" class="text-sm text-red-400">
      {{ error }}
    </p>

    <p v-if="orderActionMessage" class="text-sm text-green-400">
      {{ orderActionMessage }}
    </p>

    <div v-if="loading" class="space-y-3">
      <div
        v-for="i in 4"
        :key="i"
        class="h-20 animate-pulse rounded-xl bg-slate-800"
      />
    </div>

    <div
      v-else-if="orders.length === 0 && phone"
      class="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400"
    >
      No orders found for this phone number.
    </div>

    <div v-else class="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div class="space-y-3">
        <button
          v-for="order in orders"
          :key="order.id"
          class="w-full rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-slate-600"
          :class="selectedOrderId === order.id ? 'ring-1 ring-blue-500' : ''"
          @click="selectOrder(order)"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="font-semibold text-white">
                {{ order.product_name || "Product" }}
              </p>
              <p class="text-sm text-slate-400">
                Size: {{ order.size || "-" }} | Qty: {{ order.quantity || 1 }}
              </p>
              <p class="text-xs text-slate-500">
                {{ order.customer || "Customer" }} | {{ order.phone || "-" }}
              </p>
            </div>

            <div class="text-right">
              <p class="font-semibold text-blue-400">
                EGP {{ order.price ?? "-" }}
              </p>
              <p class="text-sm" :class="(order.status || 'pending') === 'cancelled' ? 'text-red-400' : 'text-slate-400'">
                {{ order.status || "pending" }}
              </p>
            </div>
          </div>
        </button>
      </div>

      <div v-if="selectedOrder" class="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 class="text-xl font-semibold text-white">Order Details</h2>
        <p class="mt-1 text-xs text-slate-500">
          Order ID: {{ selectedOrder.id }}
        </p>

        <div class="mt-5 space-y-3">
          <div>
            <label class="mb-1 block text-xs text-slate-400">Customer Name</label>
            <input
              v-model="orderForm.customer"
              type="text"
              class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white"
              :disabled="!isPendingOrder(selectedOrder)"
            >
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-400">Phone</label>
            <input
              v-model="orderForm.phone"
              type="tel"
              class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white"
              :disabled="!isPendingOrder(selectedOrder)"
            >
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-400">Email</label>
            <input
              v-model="orderForm.email"
              type="email"
              class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white"
              :disabled="!isPendingOrder(selectedOrder)"
            >
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs text-slate-400">Size</label>
              <input
                v-model="orderForm.size"
                type="text"
                class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                :disabled="!isPendingOrder(selectedOrder)"
              >
            </div>
            <div>
              <label class="mb-1 block text-xs text-slate-400">Quantity</label>
              <div class="flex gap-2">
                <input
                  v-model.number="orderForm.quantity"
                  type="number"
                  min="1"
                  class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                  :disabled="!isPendingOrder(selectedOrder)"
                >
                <button
                  class="rounded-xl border border-slate-600 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                  :disabled="!isPendingOrder(selectedOrder)"
                  @click="increaseQuantity"
                >
                  +1
                </button>
              </div>
            </div>
          </div>

          <div>
            <label class="mb-2 block text-xs text-slate-400">Order Add-ons</label>
            <div class="flex flex-wrap gap-2">
              <label
                v-for="addon in addonOptions"
                :key="addon"
                class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300"
              >
                <input
                  v-model="orderForm.addons"
                  :value="addon"
                  type="checkbox"
                  class="h-3 w-3"
                  :disabled="!isPendingOrder(selectedOrder)"
                >
                {{ addon }}
              </label>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-400">Order Notes</label>
            <textarea
              v-model="orderForm.notes"
              rows="3"
              class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white"
              placeholder="Any additional request"
              :disabled="!isPendingOrder(selectedOrder)"
            />
          </div>

          <div class="flex flex-wrap gap-2 pt-2">
            <button
              class="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              :disabled="!isPendingOrder(selectedOrder) || savingOrderId === selectedOrder.id"
              @click="saveOrderChanges"
            >
              {{ savingOrderId === selectedOrder.id ? "Saving..." : "Save Changes" }}
            </button>

            <button
              class="rounded-xl bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/30 disabled:opacity-60"
              :disabled="!isPendingOrder(selectedOrder) || cancellingOrderId === selectedOrder.id"
              @click="cancelOrder"
            >
              {{ cancellingOrderId === selectedOrder.id ? "Cancelling..." : "Cancel Order" }}
            </button>
          </div>

          <div class="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
            <p class="font-semibold text-slate-200">Suggested add-on categories:</p>
            <p class="mt-1">Packaging: gift wrap, premium box</p>
            <p>Delivery: express, specific time window</p>
            <p>Personalization: message card, name print</p>
            <p>After-sales: easy exchange, priority support</p>
          </div>
        </div>
      </div>

      <div v-else class="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-slate-400">
        Select an order to view details.
      </div>
    </div>
  </div>
</template>
