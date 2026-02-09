import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug, isActive: true },
      include: { category: true },
    });

    if (!product) {
      return apiError("Product not found", 404);
    }

    // Fetch related products
    const relatedProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      take: 4,
      include: { category: true },
    });

    return apiResponse({ product, relatedProducts });
  } catch (error) {
    console.error("Product fetch error:", error);
    return apiError("Failed to fetch product", 500);
  }
}
