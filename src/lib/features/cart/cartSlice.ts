import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartState, CartItem, IProduct } from '@/types';

const initialState: CartState = {
  items: [],
  totalQuantity: 0,
  totalPrice: 0,
};

const calculateTotals = (items: CartItem[]) => {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { totalQuantity, totalPrice };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<IProduct>) => {
      const product = action.payload;
      const existingItem = state.items.find((item) => item._id === product._id);
      let mutated = false;

      if (existingItem) {
        existingItem.stock = product.stock;

        if (existingItem.quantity > existingItem.stock) {
          existingItem.quantity = Math.max(existingItem.stock, 0);

          if (existingItem.quantity === 0) {
            state.items = state.items.filter((item) => item._id !== product._id);
          }

          mutated = true;
        } else if (existingItem.quantity < existingItem.stock) {
          existingItem.quantity += 1;
          mutated = true;
        }
      } else if (product.stock > 0) {
        state.items.push({
          _id: product._id,
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          image: product.image,
          quantity: 1,
          stock: product.stock,
        });
        mutated = true;
      }

      if (mutated) {
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item._id !== productId);

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalPrice = totals.totalPrice;
    },

    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const { productId, quantity } = action.payload;

      if (quantity < 1) {
        return;
      }

      const item = state.items.find((item) => item._id === productId);

      if (item) {
        const nextQuantity = Math.min(Math.max(quantity, 1), item.stock);

        if (nextQuantity !== item.quantity) {
          item.quantity = nextQuantity;

          const totals = calculateTotals(state.items);
          state.totalQuantity = totals.totalQuantity;
          state.totalPrice = totals.totalPrice;
        }
      }
    },

    incrementQuantity: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      const item = state.items.find((item) => item._id === productId);

      if (item && item.quantity < item.stock) {
        item.quantity += 1;

        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    decrementQuantity: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      const item = state.items.find((item) => item._id === productId);

      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          state.items = state.items.filter((item) => item._id !== productId);
        }

        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalPrice = 0;
    },

    hydrate: (state, action: PayloadAction<CartState>) => {
      const items = action.payload.items
        .map((item) => {
          const stock = typeof item.stock === 'number' && item.stock >= 0 ? item.stock : Number.MAX_SAFE_INTEGER;
          const maxQuantity = stock === 0 ? 0 : stock;
          const quantity = Math.min(Math.max(item.quantity, 1), maxQuantity);

          return {
            ...item,
            stock,
            quantity,
          };
        })
        .filter((item) => item.quantity > 0 && item.stock > 0);

      const totals = calculateTotals(items);

      return {
        items,
        totalQuantity: totals.totalQuantity,
        totalPrice: totals.totalPrice,
      };
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  hydrate,
} = cartSlice.actions;

export default cartSlice.reducer;
