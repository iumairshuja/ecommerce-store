'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { IOrder } from '@/types';

const OrderReceipt = () => {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<IOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/orders/${orderId}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Failed to fetch order');
        }

        setOrder(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const formatDate = (date: Date | string | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3">
          {error || 'Order not found'}
        </div>
      </div>
    );
  }

  return (
    <>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area,
          .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
          .print-header {
            border-bottom: 2px solid #000;
            margin-bottom: 20px;
            padding-bottom: 10px;
          }
          .print-footer {
            border-top: 2px solid #000;
            margin-top: 20px;
            padding-top: 10px;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="no-print mb-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Order Receipt</h1>
          <button
            onClick={handlePrint}
            className="bg-gray-900 text-white px-6 py-2 hover:bg-gray-800 transition-colors"
          >
            Print Receipt
          </button>
        </div>

        <div className="print-area bg-white border border-gray-300 p-8">
          <div className="print-header mb-8">
            <div className="text-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">E-Commerce Store</h2>
              <p className="text-gray-600">Thank you for your order!</p>
            </div>

            <div className="flex justify-between items-start border-t pt-4">
              <div>
                <p className="text-sm font-semibold text-gray-700">ORDER NUMBER</p>
                <p className="text-lg font-bold text-gray-900">
                  #{order._id?.toString().slice(-8).toUpperCase()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-700">ORDER DATE</p>
                <p className="text-gray-900">{formatDate(order.createdAt)}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">CUSTOMER INFORMATION</h3>
              <p className="text-gray-900 font-medium">{order.customerName}</p>
              <p className="text-gray-600">{order.email}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">DELIVERY ADDRESS</h3>
              <p className="text-gray-900">{order.address}</p>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">ORDER DETAILS</h3>
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left py-2 text-gray-700 font-semibold">Item</th>
                  <th className="text-center py-2 text-gray-700 font-semibold">Qty</th>
                  <th className="text-right py-2 text-gray-700 font-semibold">Price</th>
                  <th className="text-right py-2 text-gray-700 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={index} className="border-b border-gray-200">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 flex-shrink-0 border border-gray-200 relative no-print">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <span className="text-gray-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-center text-gray-900">{item.quantity}</td>
                    <td className="py-3 text-right text-gray-900">${item.price.toFixed(2)}</td>
                    <td className="py-3 text-right font-medium text-gray-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mb-8">
            <div className="w-64">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-700">Subtotal</span>
                <span className="text-gray-900">${order.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-700">Shipping</span>
                <span className="text-gray-900">FREE</span>
              </div>
              <div className="flex justify-between py-3 border-t-2 border-gray-300">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-lg font-bold text-gray-900">
                  ${order.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">PAYMENT METHOD</h3>
            <p className="text-gray-900 capitalize">{order.paymentMethod}</p>
            <p className="text-sm text-gray-600 mt-1">
              Status: <span className="font-medium capitalize">{order.status}</span>
            </p>
          </div>

          <div className="print-footer text-center text-sm text-gray-600">
            <p>Thank you for shopping with us!</p>
            <p className="mt-2">
              For any questions or concerns, please contact our support team.
            </p>
            <p className="mt-2 font-medium">E-Commerce Store © 2025</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderReceipt;
