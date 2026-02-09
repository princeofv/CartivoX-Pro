import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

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
    if (body.code) data.code = body.code.toUpperCase();
    if (body.discountType) data.discountType = body.discountType;
    if (body.discountValue !== undefined) data.discountValue = parseFloat(body.discountValue);
    if (body.minOrderValue !== undefined) data.minOrderValue = parseFloat(body.minOrderValue);
    if (body.usageLimit !== undefined) data.usageLimit = body.usageLimit ? parseInt(body.usageLimit) : null;
    if (body.expiresAt !== undefined) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);

    const coupon = await prisma.coupon.update({ where: { id }, data });
    return apiResponse(coupon);
  } catch {
    return apiError("Failed to update coupon");
  }
}

export async function DELETE(_request: NextRequest, { params }: Props) {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const { id } = await params;
    await prisma.coupon.delete({ where: { id } });
    return apiResponse({ success: true });
  } catch {
    return apiError("Failed to delete coupon");
  }
}
