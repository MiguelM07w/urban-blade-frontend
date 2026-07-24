import { create } from 'zustand';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image?: string;
  stock?: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  add: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

/** Carrito local (en memoria). El backend recalcula precios/total al crear la orden. */
export const useCart = create<CartState>((set) => ({
  items: [],
  add: (item, qty = 1) =>
    set((s) => {
      const existing = s.items.find((i) => i.productId === item.productId);
      if (existing) {
        return {
          items: s.items.map((i) =>
            i.productId === item.productId ? { ...i, quantity: i.quantity + qty } : i,
          ),
        };
      }
      return { items: [...s.items, { ...item, quantity: qty }] };
    }),
  setQty: (productId, qty) =>
    set((s) => ({
      items:
        qty <= 0
          ? s.items.filter((i) => i.productId !== productId)
          : s.items.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)),
    })),
  remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
  clear: () => set({ items: [] }),
}));

export const cartCount = (items: CartItem[]): number => items.reduce((n, i) => n + i.quantity, 0);
export const cartTotal = (items: CartItem[]): number =>
  items.reduce((n, i) => n + i.price * i.quantity, 0);
