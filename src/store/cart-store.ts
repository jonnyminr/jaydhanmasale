"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string;
  weightGram: number;
  priceInr: number; // paise
  sku: string;
  maxStock: number;
  quantity: number;
}

interface CartState {
  activeUserId: string;
  cartsByUser: Record<string, CartItem[]>;
  drawerOpen: boolean;
  bindUser: (userId?: string | null) => void;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

const DEFAULT_USER_KEY = "guest";

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      activeUserId: DEFAULT_USER_KEY,
      cartsByUser: {},
      drawerOpen: false,

      bindUser: (userId) => {
        const nextKey = userId?.trim() || DEFAULT_USER_KEY;
        const { activeUserId, cartsByUser } = get();
        if (activeUserId === nextKey) return;

        // When logging in from guest browsing, carry guest cart items into the user's cart
        const guestItems = cartsByUser[DEFAULT_USER_KEY] ?? [];
        if (nextKey !== DEFAULT_USER_KEY && guestItems.length > 0) {
          const existingUserItems = cartsByUser[nextKey] ?? [];
          const mergedMap = new Map<string, CartItem>();

          for (const item of existingUserItems) {
            mergedMap.set(item.variantId, item);
          }
          for (const item of guestItems) {
            const prev = mergedMap.get(item.variantId);
            if (prev) {
              mergedMap.set(item.variantId, {
                ...prev,
                quantity: Math.min(prev.maxStock, prev.quantity + item.quantity),
              });
            } else {
              mergedMap.set(item.variantId, item);
            }
          }

          set({
            activeUserId: nextKey,
            cartsByUser: {
              ...cartsByUser,
              [DEFAULT_USER_KEY]: [],
              [nextKey]: Array.from(mergedMap.values()),
            },
          });
          return;
        }

        set({ activeUserId: nextKey });
      },

      setDrawerOpen: (open) => set({ drawerOpen: open }),

      addItem: (item, quantity = 1) => {
        const { activeUserId, cartsByUser } = get();
        const currentItems = cartsByUser[activeUserId] ?? [];
        const existingIndex = currentItems.findIndex(
          (c) => c.variantId === item.variantId
        );

        let updatedItems: CartItem[];
        if (existingIndex >= 0) {
          updatedItems = currentItems.map((c, idx) => {
            if (idx !== existingIndex) return c;
            const nextQty = Math.min(c.maxStock, c.quantity + quantity);
            return {
              ...c,
              priceInr: item.priceInr,
              maxStock: item.maxStock,
              quantity: Math.max(1, nextQty),
            };
          });
        } else {
          updatedItems = [
            ...currentItems,
            {
              ...item,
              quantity: Math.max(1, Math.min(item.maxStock, quantity)),
            },
          ];
        }

        set({
          cartsByUser: {
            ...cartsByUser,
            [activeUserId]: updatedItems,
          },
        });
      },

      updateQuantity: (variantId, quantity) => {
        const { activeUserId, cartsByUser } = get();
        const currentItems = cartsByUser[activeUserId] ?? [];

        const updatedItems =
          quantity <= 0
            ? currentItems.filter((c) => c.variantId !== variantId)
            : currentItems.map((c) =>
                c.variantId === variantId
                  ? {
                      ...c,
                      quantity: Math.max(1, Math.min(c.maxStock, quantity)),
                    }
                  : c
              );

        set({
          cartsByUser: {
            ...cartsByUser,
            [activeUserId]: updatedItems,
          },
        });
      },

      removeItem: (variantId) => {
        const { activeUserId, cartsByUser } = get();
        const currentItems = cartsByUser[activeUserId] ?? [];
        set({
          cartsByUser: {
            ...cartsByUser,
            [activeUserId]: currentItems.filter(
              (c) => c.variantId !== variantId
            ),
          },
        });
      },

      clearCart: () => {
        const { activeUserId, cartsByUser } = get();
        set({
          cartsByUser: {
            ...cartsByUser,
            [activeUserId]: [],
          },
        });
      },
    }),
    {
      name: "jaydhan-masale-carts",
      partialize: (state) => ({
        activeUserId: state.activeUserId,
        cartsByUser: state.cartsByUser,
      }),
    }
  )
);

const EMPTY_CART_ITEMS: CartItem[] = [];

export function useActiveCartItems(): CartItem[] {
  return useCartStore(
    (state) => state.cartsByUser[state.activeUserId] ?? EMPTY_CART_ITEMS
  );
}
