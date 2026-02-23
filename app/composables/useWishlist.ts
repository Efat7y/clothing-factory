type WishlistItem = {
  id: string;
  name: string;
  price: number;
  category?: string | null;
  image?: string | null;
  addedAt: string;
};

type WishlistInput = {
  id: string | number;
  name: string;
  price: number;
  category?: string | null;
  image?: string | null;
};

type WishlistStore = Record<string, WishlistItem[]>;

const STORAGE_KEY = "mystore:wishlist:v1";

const normalizeId = (value: string | number) => String(value);

export const useWishlist = () => {
  const authUser = useState<{ id?: string } | null>("auth-user", () => null);
  const byUser = useState<WishlistStore>("wishlist:by-user", () => ({}));
  const hydrated = useState<boolean>("wishlist:hydrated", () => false);

  const userKey = computed(() => {
    const id = authUser.value?.id?.trim();
    return id ? `user:${id}` : "guest";
  });

  const hydrate = () => {
    if (!import.meta.client || hydrated.value) return;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WishlistStore;
        if (parsed && typeof parsed === "object") {
          byUser.value = parsed;
        }
      }
    } catch {
      // Ignore malformed local data and keep runtime state.
    }

    hydrated.value = true;
  };

  const persist = () => {
    if (!import.meta.client || !hydrated.value) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(byUser.value));
  };

  hydrate();

  const items = computed<WishlistItem[]>(() => {
    return byUser.value[userKey.value] ?? [];
  });

  const count = computed(() => items.value.length);

  const has = (id: string | number) => {
    const targetId = normalizeId(id);
    return items.value.some((item) => item.id === targetId);
  };

  const saveCurrentUserItems = (nextItems: WishlistItem[]) => {
    byUser.value = {
      ...byUser.value,
      [userKey.value]: nextItems,
    };
    persist();
  };

  const add = (input: WishlistInput) => {
    const targetId = normalizeId(input.id);
    if (has(targetId)) return;

    const nextItems: WishlistItem[] = [
      {
        id: targetId,
        name: input.name,
        price: Number(input.price || 0),
        category: input.category ?? null,
        image: input.image ?? null,
        addedAt: new Date().toISOString(),
      },
      ...items.value,
    ];

    saveCurrentUserItems(nextItems);
  };

  const remove = (id: string | number) => {
    const targetId = normalizeId(id);
    const nextItems = items.value.filter((item) => item.id !== targetId);
    saveCurrentUserItems(nextItems);
  };

  const toggle = (input: WishlistInput) => {
    if (has(input.id)) {
      remove(input.id);
      return false;
    }

    add(input);
    return true;
  };

  const clear = () => {
    saveCurrentUserItems([]);
  };

  return {
    items,
    count,
    has,
    add,
    remove,
    toggle,
    clear,
  };
};
