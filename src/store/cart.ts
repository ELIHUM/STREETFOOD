// src/store/cart.ts
// Gestion du panier avec Zustand + persistance localStorage

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  dishId: string;
  dishTitle: string;
  dishImage: string | null;
  vendorId: string;
  vendorName: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  vendorId: string | null; // Un seul vendeur par panier

  // Actions
  addItem: (item: CartItem) => void;
  removeItem: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;

  // Computed
  getTotal: () => number;
  getSubtotal: () => number;
  getCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      vendorId: null,

      addItem: (newItem) => {
        const { items, vendorId } = get();

        // Si panier d'un autre vendeur, demander confirmation avant d'écraser
        if (vendorId && vendorId !== newItem.vendorId && items.length > 0) {
          // Retourner false pour que l'UI puisse demander confirmation
          // Le composant devra appeler clearCart() puis addItem()
          return;
        }

        const existing = items.find((i) => i.dishId === newItem.dishId);

        if (existing) {
          set({
            items: items.map((i) =>
              i.dishId === newItem.dishId
                ? { ...i, quantity: i.quantity + newItem.quantity }
                : i
            ),
          });
        } else {
          set({
            items: [...items, newItem],
            vendorId: newItem.vendorId,
          });
        }
      },

      addItemForce: (newItem: CartItem) => {
        set({
          items: [newItem],
          vendorId: newItem.vendorId,
        });
      },

      removeItem: (dishId) => {
        const items = get().items.filter((i) => i.dishId !== dishId);
        set({ items, vendorId: items.length === 0 ? null : get().vendorId });
      },

      updateQuantity: (dishId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(dishId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.dishId === dishId ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () => set({ items: [], vendorId: null }),

      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      getTotal: () => get().getSubtotal(),

      getCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: 'streetfood-cart',
      // Ne persister que les items et vendorId
      partialize: (state) => ({ items: state.items, vendorId: state.vendorId }),
    }
  )
);
