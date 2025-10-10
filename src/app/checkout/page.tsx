const Checkout = () => {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white border border-gray-200 p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Shipping Information</h2>
                    
                    <form className="space-y-4">
                        <div>
                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                                Full Name
                            </label>
                            <input
                                type="text"
                                id="fullName"
                                className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                            />
                        </div>
                        
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                id="email"
                                className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                            />
                        </div>
                        
                        <div>
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                                Address
                            </label>
                            <textarea
                                id="address"
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                            />
                        </div>
                        
                        <div>
                            <label htmlFor="payment" className="block text-sm font-medium text-gray-700 mb-1">
                                Payment Method
                            </label>
                            <select
                                id="payment"
                                className="w-full px-4 py-2 border border-gray-300 focus:outline-none focus:border-gray-900"
                            >
                                <option value="">Select payment method</option>
                                <option value="card">Credit Card</option>
                                <option value="paypal">PayPal</option>
                                <option value="cash">Cash on Delivery</option>
                            </select>
                        </div>
                    </form>
                </div>
                
                <div className="bg-white border border-gray-200 p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
                    <p className="text-gray-600 text-sm mb-6">No items in cart</p>
                    
                    <div className="border-t border-gray-200 pt-4 mb-6">
                        <div className="flex justify-between text-lg font-semibold">
                            <span>Total</span>
                            <span>$0.00</span>
                        </div>
                    </div>
                    
                    <button
                        className="w-full bg-gray-900 text-white py-3 hover:bg-gray-800 transition-colors"
                    >
                        Complete Order
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Checkout;
