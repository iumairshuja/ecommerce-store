"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { useCategories } from "@/hooks/useProducts";
import { useAppSelector } from "@/lib/hooks";

export default function Navbar() {
  const { categories } = useCategories();
  const [showCategories, setShowCategories] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const totalQuantity = useAppSelector((state) => state.cart.totalQuantity);
  const user = useAppSelector((state) => state.auth.user);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/products" className="text-2xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
              Ecommerce Store
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              <Link 
                href="/products" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                All Products
              </Link>
              
              <div 
                className="relative"
                onMouseEnter={() => setShowCategories(true)}
                onMouseLeave={() => setShowCategories(false)}
              >
                <button className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
                  Categories
                </button>
                
                {showCategories && categories.length > 0 && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-2">
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/products?category=${encodeURIComponent(category.name)}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        {category.name} ({category.count})
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {isMounted && user && (
              <Link 
                href="/orders" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                My Orders
              </Link>
            )}
            
            <Link 
              href="/cart" 
              className="relative text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              Cart
              {isMounted && totalQuantity > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalQuantity}
                </span>
              )}
            </Link>
            
            {!isMounted ? (
              <div className="w-20 h-9 bg-gray-200 rounded animate-pulse" />
            ) : user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-700 hidden sm:inline">
                  Hello, <span className="font-semibold">{user.name}</span>
                </span>
                <button
                  onClick={handleSignOut}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}