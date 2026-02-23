import { computed } from "vue";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
  size?: string;
  category?: string | null;
};

export const useCart = () => {
  const items = useState<CartItem[]>("cart:items", () => []);
  const isOpen = useState<boolean>("cart:is-open", () => false);

  const itemCount = computed(() => {
    return items.value.reduce((total, item) => total + item.quantity, 0);
  });

  const subtotal = computed(() => {
    return items.value.reduce((total, item) => total + item.price * item.quantity, 0);
  });

  const addItem = (incoming: CartItem) => {
    const existing = items.value.find((item) => {
      return item.id === incoming.id && (item.size || "") === (incoming.size || "");
    });

    if (existing) {
      existing.quantity += incoming.quantity;
      return;
    }

    items.value.push({ ...incoming });
  };

  const updateQuantity = (id: string, size: string | undefined, quantity: number) => {
    const target = items.value.find((item) => {
      return item.id === id && (item.size || "") === (size || "");
    });

    if (!target) return;
    target.quantity = Math.max(1, quantity);
  };

  const removeItem = (id: string, size: string | undefined) => {
    items.value = items.value.filter((item) => {
      return !(item.id === id && (item.size || "") === (size || ""));
    });
  };

  const clear = () => {
    items.value = [];
  };

  const openCart = () => {
    isOpen.value = true;
  };

  const closeCart = () => {
    isOpen.value = false;
  };

  return {
    items,
    isOpen,
    itemCount,
    subtotal,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    openCart,
    closeCart,
  };
};
