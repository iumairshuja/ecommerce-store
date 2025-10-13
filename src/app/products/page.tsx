import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import connectDB from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import { Product } from "@/types";
import ProductsClient from "@/components/ProductsClient";
import AddToCartButton from "@/components/AddToCartButton";

export const metadata: Metadata = {
  title: "Products | E-Commerce Store",
  description: "Browse our curated collection of quality products. Find the perfect items for your needs with our easy-to-use filtering and search.",
};

interface PageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
  }>;
}

interface MongoFilter {
  category?: { $regex: RegExp };
  $or?: Array<{
    name?: { $regex: RegExp };
    description?: { $regex: RegExp };
  }>;
}

async function getProducts(filters: { category?: string; search?: string }): Promise<Product[]> {
  try {
    await connectDB();
    
    const filter: MongoFilter = {};

    if (filters.category) {
      filter.category = { $regex: new RegExp(filters.category, "i") };
    }

    if (filters.search) {
      filter.$or = [
        { name: { $regex: new RegExp(filters.search, "i") } },
        { description: { $regex: new RegExp(filters.search, "i") } },
      ];
    }

    const products = await ProductModel.find(filter).sort({ createdAt: -1 });

    return products.map((product) => ({
      _id: product._id.toString(),
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      stock: product.stock,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    }));
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}

async function getCategories(): Promise<Array<{ name: string; slug: string; count: number }>> {
  try {
    await connectDB();
    
    const categories = await ProductModel.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    return categories.map((cat: { _id: string; count: number }) => ({
      name: cat._id,
      slug: cat._id.toLowerCase().replace(/\s+/g, "-"),
      count: cat.count,
    }));
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="group bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <Link href={`/products/${product._id}`}>
        <div className="aspect-square overflow-hidden bg-gray-100 relative">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      </Link>
      
      <div className="p-4">
        <div className="mb-2">
          <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
            {product.category}
          </span>
        </div>
        
        <Link href={`/products/${product._id}`}>
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-gray-900">
            ${product.price.toFixed(2)}
          </span>
          
          <span className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <AddToCartButton product={product} />
      </div>
    </div>
  );
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const category = params.category;
  const search = params.search;

  const [products, categories] = await Promise.all([
    getProducts({ category, search }),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Products</h1>
          <p className="text-lg text-gray-600">Discover our curated collection of quality products</p>
        </div>

        <ProductsClient 
          categories={categories}
          initialCategory={category}
          initialSearch={search}
        />

        {products.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600">
              {search || category
                ? 'Try adjusting your filters'
                : 'Check back soon for new products'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            <div className="mt-8 text-center text-gray-600">
              Showing {products.length} {products.length === 1 ? 'product' : 'products'}
            </div>
          </>
        )}
      </div>
    </div>
  );
}