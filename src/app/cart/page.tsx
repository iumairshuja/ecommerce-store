'use client';

import Link from "next/link";
import Image from "next/image";
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { removeFromCart, incrementQuantity, decrementQuantity, updateQuantity } from "@/lib/features/cart/cartSlice";

const Cart = () => {
    const dispatch = useAppDispatch();
    const { items, totalQuantity, totalPrice } = useAppSelector((state) => state.cart);

    const handleRemoveItem = (productId: string) => {
        dispatch(removeFromCart(productId));
    };

    const handleIncrement = (productId: string) => {
        const item = items.find((cartItem) => cartItem._id === productId);
        if (!item || item.quantity >= item.stock) {
            return;
        }
        dispatch(incrementQuantity(productId));
    };

    const handleDecrement = (productId: string) => {
        dispatch(decrementQuantity(productId));
    };

    const handleQuantityChange = (productId: string, value: string) => {
        const quantity = parseInt(value);
        if (isNaN(quantity)) {
            return;
        }
        const item = items.find((cartItem) => cartItem._id === productId);
        if (!item) {
            return;
        }
        const nextQuantity = Math.min(Math.max(quantity, 1), item.stock);
        dispatch(updateQuantity({ productId, quantity: nextQuantity }));
    };

    if (items.length === 0) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
                
                <div className="bg-white border border-gray-200 p-8 text-center">
                    <p className="text-gray-600 mb-6">Your cart is empty</p>
                    <Link 
                        href="/products"
                        className="inline-block bg-gray-900 text-white px-6 py-2 hover:bg-gray-800 transition-colors"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="bg-white border border-gray-200">
                        {items.map((item) => (
                            <div key={item._id} className="flex items-center gap-4 p-6 border-b border-gray-200 last:border-b-0">
                                <div className="relative w-24 h-24 flex-shrink-0">
                                    <Image
                                        src={item.image}
                                        alt={item.name}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                
                                <div className="flex-1">
                                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                                    <p className="text-sm text-gray-600 mt-1">{item.category}</p>
                                    <p className="text-gray-900 font-semibold mt-2">${item.price.toFixed(2)}</p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleDecrement(item._id)}
                                        className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:bg-gray-100 transition-colors"
                                        aria-label="Decrease quantity"
                                    >
                                        -
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        max={item.stock}
                                        value={item.quantity}
                                        onChange={(e) => handleQuantityChange(item._id, e.target.value)}
                                        className="w-16 text-center border border-gray-300 py-1"
                                    />
                                    <button
                                        onClick={() => handleIncrement(item._id)}
                                        disabled={item.quantity >= item.stock}
                                        className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:bg-gray-100 transition-colors disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                                        aria-label="Increase quantity"
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="text-right">
                                    <p className="font-semibold text-gray-900">
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </p>
                                    <button
                                        onClick={() => handleRemoveItem(item._id)}
                                        className="text-sm text-red-600 hover:text-red-700 mt-2"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white border border-gray-200 p-6 sticky top-4">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
                        
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-600">
                                <span>Items ({totalQuantity})</span>
                                <span>${totalPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Shipping</span>
                                <span>Free</span>
                            </div>
                            <div className="border-t border-gray-200 pt-3">
                                <div className="flex justify-between text-lg font-bold text-gray-900">
                                    <span>Total</span>
                                    <span>${totalPrice.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/checkout"
                            className="block w-full bg-gray-900 text-white text-center py-3 hover:bg-gray-800 transition-colors"
                        >
                            Proceed to Checkout
                        </Link>

                        <Link
                            href="/products"
                            className="block w-full text-center mt-4 text-gray-600 hover:text-gray-900"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
 
export default Cart;