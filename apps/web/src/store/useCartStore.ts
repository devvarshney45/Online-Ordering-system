import { create } from 'zustand';
import { api, unwrapApiResponse } from '@/lib/api';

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

const generateSessionId = () => {
  if (typeof window !== 'undefined') {
    let sid = sessionStorage.getItem('cart-session-id');
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem('cart-session-id', sid);
    }
    return sid;
  }
  return crypto.randomUUID();
};

const buildCartItemId = (item: Omit<CartItem, 'quantity'>) => {
  const optionSignature = item.selectedOptions
    .map((opt) => `${opt.optionGroupId}:${opt.optionId}`)
    .sort()
    .join('|');
  return `${item.menuItemId}:${optionSignature}:${item.notes || ''}`;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  sessionId: generateSessionId(),
  tenantId: '',
  branchId: undefined,
  qrCodeId: undefined,

  setSession: (sessionId) => set({ sessionId }),
  setTenant: (tenantId) => set({ tenantId }),
  setBranch: (branchId) => set({ branchId }),
  setQrCode: (qrCodeId) => set({ qrCodeId }),

  addItem: async (item) => {
    const tenantId = get().tenantId || 'demo-gourmet';
    const sessionId = get().sessionId || generateSessionId();

    try {
      const response = await api.post<{
        sessionId: string;
        tenantId: string;
        branchId?: string;
        items: CartItem[];
      }>('/cart/items', {
        menuItemId: item.menuItemId,
        quantity: 1,
        selectedOptions: item.selectedOptions,
        notes: item.notes,
      }, {
        'x-tenant-id': tenantId,
        'x-session-id': sessionId,
      });

      const cart = unwrapApiResponse(response) || response;
      if (cart) {
        set({
          sessionId: cart.sessionId || sessionId,
          tenantId: cart.tenantId || tenantId,
          branchId: cart.branchId || get().branchId,
          items: cart.items.map((entry) => ({ ...entry, id: entry.id || buildCartItemId(entry) })),
        });
      }
    } catch {
      const cartItemId = buildCartItemId(item);
      set((state) => {
        const existing = state.items.find((i) => i.id === cartItemId);
        if (existing) {
          return {
            items: state.items.map((i) =>
              i.id === cartItemId
                ? {
                    ...i,
                    quantity: i.quantity + 1,
                    lineTotal: Math.round((i.unitPrice * (i.quantity + 1)) * 100) / 100,
                  }
                : i,
            ),
          };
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
    }
  },

  removeItem: async (id) => {
    const tenantId = get().tenantId || 'demo-gourmet';
    const sessionId = get().sessionId || generateSessionId();

    try {
      const response = await api.delete<{
        sessionId: string;
        tenantId: string;
        branchId?: string;
        items: CartItem[];
      }>(`/cart/items/${id}`, {
        'x-tenant-id': tenantId,
        'x-session-id': sessionId,
      });
      const cart = unwrapApiResponse(response) || response;
      if (cart) {
        set({
          sessionId: cart.sessionId || sessionId,
          tenantId: cart.tenantId || tenantId,
          branchId: cart.branchId || get().branchId,
          items: cart.items.map((entry) => ({ ...entry, id: entry.id || buildCartItemId(entry) })),
        });
      }
    } catch {
      set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
    }
  },

  updateQuantity: async (id, quantity) => {
    if (quantity <= 0) {
      await get().removeItem(id);
      return;
    }

    const tenantId = get().tenantId || 'demo-gourmet';
    const sessionId = get().sessionId || generateSessionId();

    try {
      const response = await api.patch<{
        sessionId: string;
        tenantId: string;
        branchId?: string;
        items: CartItem[];
      }>(`/cart/items/${id}`, { quantity }, {
        'x-tenant-id': tenantId,
        'x-session-id': sessionId,
      });
      const cart = unwrapApiResponse(response) || response;
      if (cart) {
        set({
          sessionId: cart.sessionId || sessionId,
          tenantId: cart.tenantId || tenantId,
          branchId: cart.branchId || get().branchId,
          items: cart.items.map((entry) => ({ ...entry, id: entry.id || buildCartItemId(entry) })),
        });
      }
    } catch {
      set((state) => ({
        items: state.items.map((item) =>
          item.id === id ? { ...item, quantity, lineTotal: Math.round(item.unitPrice * quantity * 100) / 100 } : item,
        ),
      }));
    }
  },

  clearCart: async () => {
    const tenantId = get().tenantId || 'demo-gourmet';
    const sessionId = get().sessionId || generateSessionId();

    try {
      await api.delete('/cart', {
        'x-tenant-id': tenantId,
        'x-session-id': sessionId,
      });
      set({ items: [] });
    } catch {
      set({ items: [] });
    }
  },

  loadCart: async () => {
    const tenantId = get().tenantId || 'demo-gourmet';
    const sessionId = get().sessionId || generateSessionId();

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
      if (cart) {
        set({
          sessionId: cart.sessionId || sessionId,
          tenantId: cart.tenantId || tenantId,
          branchId: cart.branchId || get().branchId,
          items: cart.items.map((entry) => ({ ...entry, id: entry.id || buildCartItemId(entry) })),
        });
      }
    } catch {
      // keep local state as-is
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
}));
