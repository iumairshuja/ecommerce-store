'use client';

import { useState, FormEvent } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { clearCart } from '@/lib/features/cart/cartSlice';
import { CheckoutFormData } from '@/types';
import { EMAIL_REGEX } from '@/consts/constants';

const Checkout = () => {
    const router = useRouter();
    const { data: session } = useSession();
    const dispatch = useAppDispatch();
    const { items, totalPrice } = useAppSelector((state) => state.cart);

    const [formData, setFormData] = useState<CheckoutFormData>({
        fullName: session?.user?.name || '',
        email: session?.user?.email || '',
        address: '',
        paymentMethod: '',
    });

    const [errors, setErrors] = useState<Partial<CheckoutFormData>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name as keyof CheckoutFormData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Partial<CheckoutFormData> = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!EMAIL_REGEX.test(formData.email)) {
            newErrors.email = 'Invalid email format';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Address is required';
        }

        if (!formData.paymentMethod) {
            newErrors.paymentMethod = 'Payment method is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitError('');

        if (items.length === 0) {
            setSubmitError('Your cart is empty');
            return;
        }

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const orderData = {
                customerName: formData.fullName,
                email: formData.email,
                address: formData.address,
                paymentMethod: formData.paymentMethod,
                items: items.map((item) => ({
                    productId: item._id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.image,
                })),
                totalAmount: totalPrice,
            };

            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.error || 'Failed to place order');
            }

            dispatch(clearCart());
            
            router.push(`/orders/${result.data.orderId}/receipt`);
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : 'Something went wrong');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
            
            {items.length === 0 ? (
                <div className="bg-white border border-gray-200 p-8 text-center">
                    <p className="text-gray-600 mb-4">Your cart is empty</p>
                    <button
                        onClick={() => router.push('/products')}
                        className="bg-gray-900 text-white px-6 py-2 hover:bg-gray-800 transition-colors"
                    >
                        Continue Shopping
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Shipping Information</h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                                />
                                {errors.fullName && (
                                    <p className="text-red-600 text-sm mt-1">{errors.fullName}</p>
                                )}
                            </div>
                            
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                                />
                                {errors.email && (
                                    <p className="text-red-600 text-sm mt-1">{errors.email}</p>
                                )}
                            </div>
                            
                            <div>
                                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                                    Address
                                </label>
                                <textarea
                                    id="address"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                                />
                                {errors.address && (
                                    <p className="text-red-600 text-sm mt-1">{errors.address}</p>
                                )}
                            </div>
                            
                            <div>
                                <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-1">
                                    Payment Method
                                </label>
                                <select
                                    id="paymentMethod"
                                    name="paymentMethod"
                                    value={formData.paymentMethod}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                                >
                                    <option value="">Select payment method</option>
                                    <option value="card">Credit Card</option>
                                    <option value="paypal">PayPal</option>
                                    <option value="cash">Cash on Delivery</option>
                                </select>
                                {errors.paymentMethod && (
                                    <p className="text-red-600 text-sm mt-1">{errors.paymentMethod}</p>
                                )}
                            </div>

                            {submitError && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                                    {submitError}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-gray-900 text-white py-3 hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? 'Processing...' : 'Complete Order'}
                            </button>
                        </form>
                    </div>
                    
                    <div className="bg-white border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
                        
                        <div className="space-y-4 mb-6">
                            {items.map((item) => (
                                <div key={item._id} className="flex gap-4">
                                    <div className="w-16 h-16 flex-shrink-0 border border-gray-200 relative">
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                                        <p className="text-sm font-semibold text-gray-900">
                                            ${(item.price * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <div className="border-t border-gray-200 pt-4 mb-6">
                            <div className="flex justify-between text-lg font-semibold">
                                <span>Total</span>
                                <span>${totalPrice.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Checkout;

