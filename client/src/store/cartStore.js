import { create } from "zustand";
import api from "../api/axios";

const useCartStore = create((set, get) => ({
  items: [],
  subtotal: 0,

  fetchCart: async () => {
    const { data } = await api.get("/cart");
    set({ items: data.items, subtotal: data.subtotal });
  },

  addToCart: async (productId, size, quantity = 1) => {
    await api.post("/cart", { productId, size, quantity });
    await get().fetchCart();
  },

  updateQuantity: async (productId, size, quantity) => {
    await api.patch(`/cart/${productId}`, { size, quantity });
    await get().fetchCart();
  },

  removeItem: async (productId, size) => {
    await api.delete(`/cart/${productId}`, { params: { size } });
    await get().fetchCart();
  },

  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));

export default useCartStore;