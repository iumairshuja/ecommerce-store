import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { Product as ProductType, ApiResponse } from "@/types";

interface ProductQuery {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

interface MongoFilter {
  category?: { $regex: RegExp };
  price?: {
    $gte?: number;
    $lte?: number;
  };
  $or?: Array<{
    name?: { $regex: RegExp };
    description?: { $regex: RegExp };
  }>;
}

function buildProductFilter(query: ProductQuery): MongoFilter {
  const filter: MongoFilter = {};

  if (query.category) {
    filter.category = { $regex: new RegExp(query.category, "i") };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) {
      filter.price.$gte = query.minPrice;
    }
    if (query.maxPrice !== undefined) {
      filter.price.$lte = query.maxPrice;
    }
  }

  if (query.search) {
    filter.$or = [
      { name: { $regex: new RegExp(query.search, "i") } },
      { description: { $regex: new RegExp(query.search, "i") } },
    ];
  }

  return filter;
}

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<ProductType[]>>> {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category") || undefined;
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
    const search = searchParams.get("search") || undefined;

    const query: ProductQuery = {
      category,
      minPrice,
      maxPrice,
      search,
    };

    const filter = buildProductFilter(query);
    
    const products = await Product.find(filter)
      .sort({ createdAt: -1 });

    const serializedProducts = products.map((product) => ({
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

    return NextResponse.json(
      {
        success: true,
        data: serializedProducts,
      },
      { 
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}
