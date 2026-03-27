<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useOrders } from "~/composables/useOrders";

definePageMeta({
  layout: "admin",
  middleware: ["auth", "admin-client"],
});

const { orders, loading, fetchOrders, deleteOrder } = useOrders();
const { t } = useSiteI18n();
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
    <div>
      <h1 class="text-3xl font-bold text-white">{{ t("admin.orders") }}</h1>
      <p class="mt-1 text-slate-400">{{ t("admin.manageOrders") }}</p>
    </div>

    <OrdersTableSkeleton v-if="loading" />

    <UiEmptyState
      v-else-if="orders.length === 0"
      :title="t('admin.noOrders')"
      :description="t('admin.noOrdersDesc')"
    >
      <template #icon>O</template>
    </UiEmptyState>

    <div v-else class="rounded-2xl border border-slate-800 bg-slate-900">
      <div
        v-for="order in orders"
        :key="order.id"
        class="flex items-center justify-between border-b border-slate-800 p-4 last:border-0"
      >
        <div>
          <p class="font-medium text-white">
            {{ order.product_name || t("admin.productFallback") }}
          </p>
          <p class="text-sm text-slate-400">
            {{ order.customer || t("admin.customerFallback") }} - {{ order.phone || "-" }}
          </p>
          <p class="text-xs text-slate-500">
            {{ t("admin.emailLabel") }}: {{ order.email || "-" }}
          </p>
          <p class="text-xs text-slate-500">
            {{ t("admin.sizeLabel") }}: {{ order.size || "-" }} | {{ t("admin.qtyLabel") }}: {{ order.quantity || 1 }} | {{ t("admin.statusLabel") }}: {{ order.status || t("orders.pending") }}
          </p>
        </div>

        <button
          class="rounded-xl bg-red-500/10 px-4 py-2 text-red-400 transition hover:bg-red-500/20"
          @click="askDelete(order.id)"
        >
          {{ t("admin.delete") }}
        </button>
      </div>
    </div>

    <ConfirmModal
      v-if="showConfirm"
      :title="t('admin.deleteOrderTitle')"
      :message="t('admin.deleteOrderMessage')"
      @cancel="showConfirm = false"
      @confirm="confirmDelete"
    />
  </div>
</template>
