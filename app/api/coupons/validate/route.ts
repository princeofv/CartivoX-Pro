import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiResponse, apiError } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const { code, subtotal } = await request.json();

    if (!code) {
      return apiError("Coupon code is required", 400);
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return apiError("Invalid coupon code", 404);
    }

    if (!coupon.isActive) {
      return apiError("This coupon is no longer active", 400);
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return apiError("This coupon has expired", 400);
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return apiError("This coupon has reached its usage limit", 400);
    }

    if (subtotal < coupon.minOrderValue) {
      return apiError(
        `Minimum order value is ₹${coupon.minOrderValue}`,
        400
      );
    }

    let discount = 0;
    if (coupon.discountType === "PERCENTAGE") {
      discount = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discountValue;
    }

    return apiResponse({
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discount: Math.round(discount * 100) / 100,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return apiError("Failed to validate coupon", 500);
  }
}
