import { create } from 'zustand';

// In-memory cart for Phase 1. Persistence and checkout connect in a later phase.
export const useCartStore = create((set) => ({
  items: [],

  addItem: (product) =>
    set((state) => {
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.id === product.id ? { ...item, qty: item.qty + 1 } : item
          ),
        };
      }
      return {
        items: [
          ...state.items,
          { id: product.id, name: product.name, price: product.price, qty: 1 },
        ],
      };
    }),

  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

  clear: () => set({ items: [] }),
}));

export const selectCartCount = (state) => state.items.reduce((sum, item) => sum + item.qty, 0);

export const selectCartTotal = (state) =>
  state.items.reduce((sum, item) => sum + item.price * item.qty, 0);