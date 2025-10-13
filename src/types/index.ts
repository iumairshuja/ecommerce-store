import { DefaultSession } from "next-auth";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  token?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory {
  name: string;
  slug: string;
  count: number;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  [key: string]: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  [key: string]: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: Partial<IUser>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export interface CartItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  quantity: number;
  stock: number;
}

export interface CartState {
  items: CartItem[];
  totalQuantity: number;
  totalPrice: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface IOrder {
  _id?: string;
  userId?: string;
  customerName: string;
  email: string;
  address: string;
  paymentMethod: string;
  items: OrderItem[];
  totalAmount: number;
  status?: 'pending' | 'processing' | 'completed' | 'cancelled';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CheckoutFormData {
  fullName: string;
  email: string;
  address: string;
  paymentMethod: string;
}

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      email: string;
      name: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    email: string;
    name: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    email: string;
    name: string;
  }
}
