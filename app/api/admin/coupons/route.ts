import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });

    return apiResponse(coupons);
  } catch {
    return apiError("Failed to fetch coupons");
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const body = await request.json();

    const coupon = await prisma.coupon.create({
      data: {
        code: body.code.toUpperCase(),
        discountType: body.discountType,
        discountValue: parseFloat(body.discountValue),
        minOrderValue: parseFloat(body.minOrderValue) || 0,
        usageLimit: parseInt(body.usageLimit) || null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
      },
    });

    return apiResponse(coupon, 201);
  } catch {
    return apiError("Failed to create coupon");
  }
}
