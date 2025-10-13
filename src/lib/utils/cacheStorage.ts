import { CartState } from '@/types';

const CACHE_NAME = 'ecommerce-store-cache';
const CART_KEY = 'cart';

const getCacheRequest = (key: string) => new Request(`https://cache/${key}`);

const withCache = async <T>(key: string, data?: T): Promise<T | undefined> => {
  if (typeof window === 'undefined' || !('caches' in window)) return undefined;

  try {
    const cache = await caches.open(CACHE_NAME);

    if (data !== undefined) {
      const response = new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      });
      await cache.put(getCacheRequest(key), response);
      return data;
    }

    const match = await cache.match(getCacheRequest(key));
    if (!match) return undefined;

    return await match.json() as T;
  } catch (error) {
    console.error('Cache error:', error);
    return undefined;
  }
};

export const saveCartToCache = (cart: CartState) => withCache(CART_KEY, cart);
export const loadCartFromCache = () => withCache<CartState>(CART_KEY);

