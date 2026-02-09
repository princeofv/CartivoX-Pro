import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify, apiResponse, apiError } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: Props) {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const { id } = await params;
    const body = await request.json();

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) {
      data.name = body.name;
      data.slug = slugify(body.name);
    }
    if (body.description !== undefined) data.description = body.description;
    if (body.price !== undefined) data.price = parseFloat(body.price);
    if (body.compareAt !== undefined) data.compareAt = body.compareAt ? parseFloat(body.compareAt) : null;
    
    // Handle image and images fields
    if (body.image !== undefined || body.images !== undefined) {
      const imageArray: string[] = [];
      if (body.image) imageArray.push(body.image);
      if (body.images) {
        const additionalImages = typeof body.images === "string"
          ? body.images.split(",").map((s: string) => s.trim()).filter(Boolean)
          : body.images;
        imageArray.push(...additionalImages);
      }
      if (imageArray.length > 0) {
        data.images = JSON.stringify([...new Set(imageArray)]);
      }
    }
    
    if (body.categoryId !== undefined) data.categoryId = body.categoryId || null;
    if (body.stock !== undefined) data.stock = parseInt(body.stock);
    if (body.sku !== undefined) data.sku = body.sku;
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);

    const product = await prisma.product.update({ where: { id }, data });
    return apiResponse(product);
  } catch {
    return apiError("Failed to update product");
  }
}

export async function DELETE(_request: NextRequest, { params }: Props) {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return apiResponse({ success: true });
  } catch {
    return apiError("Failed to delete product");
  }
}
