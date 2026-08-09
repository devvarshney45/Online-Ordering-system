import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api, unwrapApiResponse } from '@/lib/api';

const getBrowserStorage = () => {
  if (typeof window === 'undefined') return null;
  return window.localStorage;
};

const createSafeStorage = () => ({
  getItem: (name: string): string | null => {
    const storage = getBrowserStorage();
    return storage ? storage.getItem(name) : null;
  },
  setItem: (name: string, value: string) => {
    const storage = getBrowserStorage();
    if (storage) {
      storage.setItem(name, value);
    }
  },
  removeItem: (name: string) => {
    const storage = getBrowserStorage();
    if (storage) {
      storage.removeItem(name);
    }
  },
});

export interface CartItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  menuItemImageUrl?: string;
  quantity: number;
  unitPrice: number;
  selectedOptions: {
    optionGroupId: string;
    optionId: string;
    optionName: string;
    additionalPrice: number;
  }[];
  notes?: string;
  lineTotal: number;
}

interface CartState {
  items: CartItem[];
  sessionId: string;
  tenantId: string;
  branchId?: string;
  qrCodeId?: string;
  isHydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  setSession: (sessionId: string) => void;
  setTenant: (tenantId: string) => void;
  setBranch: (branchId: string) => void;
  setQrCode: (qrCodeId: string) => void;
  addItem: (item: Omit<CartItem, 'quantity'>) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  loadCart: () => Promise<void>;
  getSubtotal: () => number;
  getTax: () => number;
  getTotal: () => number;
  getItemCount: () => number;
  hydrateFromApi: (cart: {
    sessionId: string;
    tenantId: string;
    branchId?: string;
    items: CartItem[];
  }) => void;
}

const buildCartItemId = (item: Omit<CartItem, 'quantity'>) => {
  const optionSignature = (item.selectedOptions || [])
    .map((opt) => `${opt.optionGroupId}:${opt.optionId}`)
    .sort()
    .join('|');
  return `${item.menuItemId}:${optionSignature}:${item.notes || ''}`;
};

const getInitialSessionId = () => {
  const storage = getBrowserStorage();
  if (storage) {
    let sid = storage.getItem('cart-session-id');
    if (!sid) {
      sid = crypto.randomUUID();
      storage.setItem('cart-session-id', sid);
    }
    return sid;
  }
  return 'default-session';
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      sessionId: getInitialSessionId(),
      tenantId: 'demo-gourmet',
      branchId: undefined,
      qrCodeId: undefined,
      isHydrated: false,

      setHydrated: (isHydrated) => set({ isHydrated }),
      setSession: (sessionId) => {
        const storage = getBrowserStorage();
        if (storage) {
          storage.setItem('cart-session-id', sessionId);
        }
        set({ sessionId });
      },
      setTenant: (tenantId) => set({ tenantId }),
      setBranch: (branchId) => set({ branchId }),
      setQrCode: (qrCodeId) => set({ qrCodeId }),

      addItem: async (item) => {
        const tenantId = get().tenantId || 'demo-gourmet';
        const sessionId = get().sessionId || getInitialSessionId();
        const cartItemId = buildCartItemId(item);

        // Optimistic UI update immediately
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) => i.id === cartItemId || i.menuItemId === item.menuItemId,
          );
          if (existingIndex >= 0) {
            const updated = [...state.items];
            const existing = updated[existingIndex];
            const newQty = existing.quantity + 1;
            updated[existingIndex] = {
              ...existing,
              quantity: newQty,
              lineTotal: Math.round(existing.unitPrice * newQty * 100) / 100,
            };
            return { items: updated };
          }
          return {
            items: [
              ...state.items,
              {
                ...item,
                id: cartItemId,
                quantity: 1,
                lineTotal: Math.round(item.unitPrice * 100) / 100,
              },
            ],
          };
        });

        // Background API sync
        try {
          const response = await api.post<{
            sessionId: string;
            tenantId: string;
            branchId?: string;
            items: CartItem[];
          }>(
            '/cart/items',
            {
              menuItemId: item.menuItemId,
              quantity: 1,
              selectedOptions: item.selectedOptions || [],
              notes: item.notes,
            },
            {
              'x-tenant-id': tenantId,
              'x-session-id': sessionId,
            },
          );

          const cart = unwrapApiResponse(response) || response;
          if (cart && Array.isArray(cart.items) && cart.items.length > 0) {
            set({
              sessionId: cart.sessionId || sessionId,
              tenantId: cart.tenantId || tenantId,
              branchId: cart.branchId || get().branchId,
              items: cart.items.map((entry) => ({
                ...entry,
                id: entry.id || buildCartItemId(entry),
              })),
            });
          }
        } catch (err) {
          console.warn('Backend cart sync note (using persistent local cart):', err);
        }
      },

      removeItem: async (id) => {
        const tenantId = get().tenantId || 'demo-gourmet';
        const sessionId = get().sessionId || getInitialSessionId();

        set((state) => ({
          items: state.items.filter((item) => item.id !== id && item.menuItemId !== id),
        }));

        try {
          await api.delete(`/cart/items/${id}`, {
            'x-tenant-id': tenantId,
            'x-session-id': sessionId,
          });
        } catch {
          // Keep local removal
        }
      },

      updateQuantity: async (id, quantity) => {
        if (quantity <= 0) {
          await get().removeItem(id);
          return;
        }

        const tenantId = get().tenantId || 'demo-gourmet';
        const sessionId = get().sessionId || getInitialSessionId();

        set((state) => ({
          items: state.items.map((item) =>
            item.id === id || item.menuItemId === id
              ? { ...item, quantity, lineTotal: Math.round(item.unitPrice * quantity * 100) / 100 }
              : item,
          ),
        }));

        try {
          await api.patch(
            `/cart/items/${id}`,
            { quantity },
            {
              'x-tenant-id': tenantId,
              'x-session-id': sessionId,
            },
          );
        } catch {
          // Keep local quantity
        }
      },

      clearCart: async () => {
        const tenantId = get().tenantId || 'demo-gourmet';
        const sessionId = get().sessionId || getInitialSessionId();

        set({ items: [] });

        try {
          await api.delete('/cart', {
            'x-tenant-id': tenantId,
            'x-session-id': sessionId,
          });
        } catch {
          // Keep cleared state
        }
      },

      loadCart: async () => {
        const tenantId = get().tenantId || 'demo-gourmet';
        const sessionId = get().sessionId || getInitialSessionId();

        try {
          const response = await api.get<{
            sessionId: string;
            tenantId: string;
            branchId?: string;
            items: CartItem[];
          }>('/cart', {
            'x-tenant-id': tenantId,
            'x-session-id': sessionId,
          });
          const cart = unwrapApiResponse(response) || response;
          if (cart && Array.isArray(cart.items) && cart.items.length > 0) {
            set({
              sessionId: cart.sessionId || sessionId,
              tenantId: cart.tenantId || tenantId,
              branchId: cart.branchId || get().branchId,
              items: cart.items.map((entry) => ({
                ...entry,
                id: entry.id || buildCartItemId(entry),
              })),
            });
          }
        } catch {
          // preserve local persisted items
        }
      },

      getSubtotal: () => get().items.reduce((acc, item) => acc + item.lineTotal, 0),
      getTax: () => {
        const subtotal = get().getSubtotal();
        return Math.round(subtotal * 0.08 * 100) / 100;
      },
      getTotal: () => Math.round((get().getSubtotal() + get().getTax()) * 100) / 100,
      getItemCount: () => get().items.reduce((acc, item) => acc + item.quantity, 0),

      hydrateFromApi: (cart) =>
        set({
          sessionId: cart.sessionId,
          tenantId: cart.tenantId,
          branchId: cart.branchId || undefined,
          qrCodeId: get().qrCodeId,
          items: cart.items.map((item) => ({
            ...item,
            id: item.id || `${item.menuItemId}-${Date.now()}`,
          })),
        }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => createSafeStorage()),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
