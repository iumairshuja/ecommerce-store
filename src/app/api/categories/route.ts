import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { ICategory, ApiResponse } from "@/types";

export async function GET(): Promise<NextResponse<ApiResponse<ICategory[]>>> {
  try {
    await connectDB();

    const categories = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          name: "$_id",
          slug: {
            $toLower: {
              $replaceAll: {
                input: "$_id",
                find: " ",
                replacement: "-",
              },
            },
          },
          count: 1,
        },
      },
      {
        $sort: { name: 1 },
      },
    ]);

    return NextResponse.json(
      {
        success: true,
        data: categories,
      },
      { 
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch categories",
      },
      { status: 500 }
    );
  }
}
