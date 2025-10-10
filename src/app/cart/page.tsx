import Link from "next/link";

const Cart = () => {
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
 
export default Cart;