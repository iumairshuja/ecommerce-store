import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { Order as OrderType, OrderItem } from '@/types';
import { EMAIL_REGEX } from '@/consts/constants';

export async function GET() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const orders = await Order.find({ userId: session.user.id })
      .sort({ createdAt: -1 });

    return NextResponse.json(
      { success: true, data: orders },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const body = await request.json();

    const { customerName, email, address, paymentMethod, items, totalAmount } = body;

    if (!customerName?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Customer name is required' },
        { status: 400 }
      );
    }

    if (!email?.trim() || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Valid email is required' },
        { status: 400 }
      );
    }

    if (!address?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Address is required' },
        { status: 400 }
      );
    }

    if (!paymentMethod || !['card', 'paypal', 'cash'].includes(paymentMethod)) {
      return NextResponse.json(
        { success: false, error: 'Valid payment method is required' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 }
      );
    }

    if (typeof totalAmount !== 'number' || totalAmount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid total amount' },
        { status: 400 }
      );
    }

    const validatedItems: OrderItem[] = items.map((item: OrderItem) => {
      if (!item.productId || !item.name || typeof item.price !== 'number' || typeof item.quantity !== 'number') {
        throw new Error('Invalid item data');
      }

      return {
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || '',
      };
    });

    const calculatedTotal = validatedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      return NextResponse.json(
        { success: false, error: 'Total amount mismatch' },
        { status: 400 }
      );
    }

    const orderData: Partial<OrderType> = {
      userId: session?.user?.id,
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
      address: address.trim(),
      paymentMethod,
      items: validatedItems,
      totalAmount: calculatedTotal,
      status: 'pending',
    };

    const order = await Order.create(orderData);

    for (const item of validatedItems) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          orderId: order._id,
          status: order.status,
          totalAmount: order.totalAmount,
        },
        message: 'Order placed successfully'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Order creation error:', error);

    if (error instanceof Error && error.message === 'Invalid item data') {
      return NextResponse.json(
        { success: false, error: 'Invalid item data in cart' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
