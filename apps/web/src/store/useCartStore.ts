import { create } from 'zustand';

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
  setSession: (sessionId: string) => void;
  setTenant: (tenantId: string) => void;
  setBranch: (branchId: string) => void;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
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

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  sessionId: generateSessionId(),
  tenantId: '',
  branchId: undefined,

  setSession: (sessionId) => set({ sessionId }),
  setTenant: (tenantId) => set({ tenantId }),
  setBranch: (branchId) => set({ branchId }),

  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
          ),
        };
      }
      return { items: [...state.items, { ...item, quantity: 1 }] };
    }),

  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((i) => i.id !== id),
    })),

  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      get().removeItem(id);
      return;
    }
    set((state) => ({
      items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
    }));
  },

  clearCart: () => set({ items: [] }),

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
      items: cart.items.map((item) => ({
        ...item,
        id: item.id || `${item.menuItemId}-${Date.now()}`,
      })),
    }),
}));
