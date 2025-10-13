'use client';

import { useAppDispatch } from '@/lib/hooks';
import { addToCart } from '@/lib/features/cart/cartSlice';
import { IProduct } from '@/types';
import { useState } from 'react';

interface AddToCartButtonProps {
  product: IProduct;
  fullWidth?: boolean;
}

export default function AddToCartButton({ product, fullWidth = false }: AddToCartButtonProps) {
  const dispatch = useAppDispatch();
  const [isAdded, setIsAdded] = useState(false);

  const handleAddToCart = () => {
    dispatch(addToCart(product));
    setIsAdded(true);
    
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={product.stock === 0 || isAdded}
      className={`${
        fullWidth ? 'w-full py-4 px-8 text-lg' : 'w-full py-2 px-4'
      } font-semibold rounded-lg transition-colors ${
        product.stock === 0
          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
          : isAdded
          ? 'bg-green-600 text-white'
          : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
    >
      {product.stock === 0 ? 'Out of Stock' : isAdded ? 'Added to Cart ✓' : 'Add to Cart'}
    </button>
  );
}
