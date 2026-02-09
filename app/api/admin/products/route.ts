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

    // Combine image and images into a single array
    const imageArray: string[] = [];
    if (body.image) imageArray.push(body.image);
    if (body.images) {
      const additionalImages = typeof body.images === "string" 
        ? body.images.split(",").map((s: string) => s.trim()).filter(Boolean)
        : body.images;
      imageArray.push(...additionalImages);
    }

    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug,
        description: body.description || "",
        price: parseFloat(body.price),
        compareAt: body.compareAt ? parseFloat(body.compareAt) : null,
        images: JSON.stringify([...new Set(imageArray)]), // Remove duplicates and stringify
        categoryId: body.categoryId || null,
        stock: parseInt(body.stock) || 0,
        sku: body.sku || `SKU-${Date.now()}`,
        isFeatured: Boolean(body.isFeatured),
        isActive: Boolean(body.isActive ?? true),
      },
    });

    return apiResponse(product, 201);
  } catch (error) {
    console.error("Create product error:", error);
    return apiError("Failed to create product");
  }
}
