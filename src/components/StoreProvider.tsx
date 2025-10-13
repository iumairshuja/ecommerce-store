'use client';

import { useRef, useEffect } from 'react';
import { Provider } from 'react-redux';
import { useSession } from 'next-auth/react';
import { makeStore, AppStore } from '@/lib/store';
import { hydrate } from '@/lib/features/cart/cartSlice';
import { setUser } from '@/lib/features/auth/authSlice';
import { loadCartFromCache, saveCartToCache } from '@/lib/utils/cacheStorage';
import { useAppDispatch } from '@/lib/hooks';

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeRef = useRef<AppStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    if (!storeRef.current) return;

    loadCartFromCache().then((cart) => {
      if (cart && storeRef.current) {
        storeRef.current.dispatch(hydrate(cart));
      }
    });
  }, []);

  useEffect(() => {
    if (!storeRef.current) return;

    const unsubscribe = storeRef.current.subscribe(() => {
      const state = storeRef.current?.getState();
      if (state) {
        saveCartToCache(state.cart);
      }
    });

    return unsubscribe;
  }, []);

  return (
    <Provider store={storeRef.current}>
      <AuthSync />
      {children}
    </Provider>
  );
}

function AuthSync() {
  const dispatch = useAppDispatch();
  const { data: session } = useSession();

  useEffect(() => {
    const user = session?.user
      ? {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
        }
      : undefined;

    dispatch(setUser(user));
  }, [dispatch, session]);

  return null;
}
