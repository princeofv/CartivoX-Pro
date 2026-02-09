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
    if (body.compareAtPrice !== undefined) data.compareAtPrice = body.compareAtPrice ? parseFloat(body.compareAtPrice) : null;
    if (body.image !== undefined) data.image = body.image || null;
    if (body.images !== undefined) {
      data.images = typeof body.images === "string"
        ? body.images.split(",").map((s: string) => s.trim()).filter(Boolean)
        : body.images;
    }
    if (body.categoryId !== undefined) data.categoryId = body.categoryId || null;
    if (body.stock !== undefined) data.stock = parseInt(body.stock);
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.isArchived !== undefined) data.isArchived = Boolean(body.isArchived);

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
