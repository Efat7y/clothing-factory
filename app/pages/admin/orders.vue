<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useOrders } from "~/composables/useOrders";

definePageMeta({
  layout: "admin",
  middleware: ["auth", "admin-client"],
});

const { orders, loading, fetchOrders, deleteOrder } = useOrders();
const showConfirm = ref(false);
const selectedId = ref<string | null>(null);

const askDelete = (id: string) => {
  selectedId.value = id;
  showConfirm.value = true;
};

const confirmDelete = async () => {
  if (!selectedId.value) return;

  await deleteOrder(selectedId.value);
  showConfirm.value = false;
  selectedId.value = null;

  await fetchOrders();
};

onMounted(fetchOrders);
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-white">Orders</h1>
      <p class="text-slate-400 mt-1">Manage customer orders</p>
    </div>

    <!-- Loading -->
    <OrdersTableSkeleton v-if="loading" />

    <!-- Empty -->
    <UiEmptyState
      v-else-if="orders.length === 0"
      title="No orders yet"
      description="Once customers start ordering, you'll see them here."
    >
      <template #icon>🧾</template>
    </UiEmptyState>

    <!-- Table -->
    <div v-else class="rounded-2xl border border-slate-800 bg-slate-900">
      <div
        v-for="order in orders"
        :key="order.id"
        class="flex items-center justify-between border-b border-slate-800 p-4 last:border-0"
      >
        <div>
          <p class="font-medium text-white">
            {{ order.product_name || "Product" }}
          </p>
          <p class="text-sm text-slate-400">
            {{ order.customer || "Customer" }} - {{ order.phone || "-" }}
          </p>
          <p class="text-xs text-slate-500">
            Email: {{ order.email || "-" }}
          </p>
          <p class="text-xs text-slate-500">
            Size: {{ order.size || "-" }} | Qty: {{ order.quantity || 1 }} | Status: {{ order.status || "pending" }}
          </p>
        </div>

        <button
          class="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
          @click="askDelete(order.id)"
        >
          Delete
        </button>
      </div>
    </div>

    <!-- Confirm Modal -->
    <ConfirmModal
      v-if="showConfirm"
      title="Delete order?"
      message="This action cannot be undone."
      @cancel="showConfirm = false"
      @confirm="confirmDelete"
    />
  </div>
</template>
