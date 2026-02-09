import { prisma } from "@/lib/prisma";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return apiResponse({ data: categories });
  } catch (error) {
    console.error("Categories fetch error:", error);
    return apiError("Failed to fetch categories", 500);
  }
}
