import { CartState } from '@/types';

const CART_STORAGE_KEY = 'cart';

export const saveCartToLocalStorage = (cart: CartState) => {
  if (typeof window === 'undefined') return;
  
  try {
    const serializedCart = JSON.stringify(cart);
    localStorage.setItem(CART_STORAGE_KEY, serializedCart);
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
};

export const loadCartFromLocalStorage = (): CartState | undefined => {
  if (typeof window === 'undefined') return undefined;
  
  try {
    const serializedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (serializedCart === null) {
      return undefined;
    }
    return JSON.parse(serializedCart);
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
    return undefined;
  }
};
