'use client';

import { useRef, useEffect } from 'react';
import { Provider } from 'react-redux';
import { makeStore, AppStore } from '@/lib/store';
import { loadCartFromLocalStorage, saveCartToLocalStorage } from '@/lib/utils/localStorage';

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeRef = useRef<AppStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = makeStore();
    
    if (typeof window !== 'undefined') {
      const persistedCart = loadCartFromLocalStorage();
      if (persistedCart) {
        storeRef.current.dispatch({
          type: 'cart/hydrate',
          payload: persistedCart,
        });
      }
    }
  }

  useEffect(() => {
    if (!storeRef.current) return;

    const unsubscribe = storeRef.current.subscribe(() => {
      const state = storeRef.current?.getState();
      if (state) {
        saveCartToLocalStorage(state.cart);
      }
    });

    return () => unsubscribe();
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
