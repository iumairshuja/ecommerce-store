"use client";

import { useState, useEffect, useCallback } from "react";
import { IProduct, ICategory, ProductFilters, ApiResponse } from "@/types";

interface UseProductsReturn {
  products: IProduct[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

interface UseCategoriesReturn {
  categories: ICategory[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

interface UseProductReturn {
  product: IProduct | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useProducts(filters?: ProductFilters): UseProductsReturn {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      
      if (filters?.category) {
        params.append("category", filters.category);
      }
      if (filters?.minPrice !== undefined) {
        params.append("minPrice", filters.minPrice.toString());
      }
      if (filters?.maxPrice !== undefined) {
        params.append("maxPrice", filters.maxPrice.toString());
      }
      if (filters?.search) {
        params.append("search", filters.search);
      }

      const queryString = params.toString();
      const url = `/api/products${queryString ? `?${queryString}` : ""}`;

      const response = await fetch(url);
      const data: ApiResponse<IProduct[]> = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch products");
      }

      setProducts(data.data || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  }, [filters?.category, filters?.minPrice, filters?.maxPrice, filters?.search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, refetch: fetchProducts };
}

export function useProduct(id: string): UseProductReturn {
  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProduct = useCallback(async () => {
    if (!id) {
      setError("Product ID is required");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/products/${id}`);
      const data: ApiResponse<IProduct> = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch product");
      }

      setProduct(data.data || null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      console.error("Error fetching product:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  return { product, loading, error, refetch: fetchProduct };
}

export function useCategories(): UseCategoriesReturn {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/categories");
      const data: ApiResponse<ICategory[]> = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch categories");
      }

      setCategories(data.data || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      console.error("Error fetching categories:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, error, refetch: fetchCategories };
}
