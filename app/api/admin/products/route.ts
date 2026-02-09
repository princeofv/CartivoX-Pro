import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify, apiResponse, apiError } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const body = await request.json();
    const slug = slugify(body.name);

    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug,
        description: body.description || "",
        price: parseFloat(body.price),
        compareAtPrice: body.compareAtPrice ? parseFloat(body.compareAtPrice) : null,
        image: body.image || null,
        images: body.images ? (typeof body.images === "string" ? body.images.split(",").map((s: string) => s.trim()).filter(Boolean) : body.images) : [],
        categoryId: body.categoryId || null,
        stock: parseInt(body.stock) || 0,
        isFeatured: Boolean(body.isFeatured),
        isArchived: Boolean(body.isArchived),
      },
    });

    return apiResponse(product, 201);
  } catch (error) {
    console.error("Create product error:", error);
    return apiError("Failed to create product");
  }
}
