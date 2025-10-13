import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import connectDB from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import { Product } from "@/types";
import AddToCartButton from "@/components/AddToCartButton";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

async function getProduct(id: string): Promise<Product | null> {
  try {
    await connectDB();
    const product = await ProductModel.findById(id);
    
    if (!product) return null;

    return {
      _id: product._id.toString(),
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      stock: product.stock,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: "Product Not Found | E-Commerce Store",
      description: "The product you are looking for does not exist.",
    };
  }

  return {
    title: `${product.name} | E-Commerce Store`,
    description: product.description,
  };
}

export async function generateStaticParams() {
  try {
    await connectDB();
    const products = await ProductModel.find({}).select('_id');
    
    return products.map((product: { _id: { toString: () => string } }) => ({
      id: product._id.toString(),
    }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <Link 
          href="/products" 
          className="text-blue-600 hover:text-blue-700 mb-6 inline-flex items-center gap-2 font-medium"
        >
          <span>&larr;</span> Back to Products
        </Link>
        
        <div className="mt-8 text-center py-16 bg-white border border-red-200 rounded-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
          <p className="text-gray-600 mb-6">The product you are looking for does not exist.</p>
          <Link
            href="/products"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link 
          href="/products" 
          className="text-blue-600 hover:text-blue-700 mb-8 inline-flex items-center gap-2 font-medium transition-colors"
        >
          <span>&larr;</span> Back to Products
        </Link>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-8 bg-white rounded-lg p-8 shadow-sm">
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
          
          <div className="flex flex-col">
            <div className="mb-4">
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded-full">
                {product.category}
              </span>
            </div>
            
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>
            
            <div className="mb-6">
              <span className="text-4xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
            </div>
            
            <div className="mb-6">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                product.stock > 0 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>
            
            <div className="mb-8 flex-grow">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>
            
            <div className="border-t pt-6">
              <AddToCartButton product={product} fullWidth />
            </div>
            
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600 mb-1">Category</p>
                <p className="font-semibold text-gray-900">{product.category}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600 mb-1">Product ID</p>
                <p className="font-semibold text-gray-900 text-xs">{product._id}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}