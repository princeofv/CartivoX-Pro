import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createRazorpayOrder } from "@/lib/razorpay";
import { generateOrderNumber, apiResponse, apiError } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { items, addressId, couponCode } = body;

    if (!items?.length || !addressId) {
      return apiError("Missing required fields", 400);
    }

    const address = await prisma.address.findFirst({
      where: { id: addressId, userId: user.id },
    });
    if (!address) return apiError("Invalid address", 400);

    const productIds = items.map((i: { productId: string }) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    let subtotal = 0;
    const orderItems: Array<{
      productId: string;
      name: string;
      price: number;
      quantity: number;
      image: string | null;
    }> = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return apiError(`Product not found`, 400);
      if (product.stock < item.quantity) {
        return apiError(`Insufficient stock for ${product.name}`, 400);
      }
      
      // Extract first image from images JSON string
      const imageArray = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
      const firstImage = Array.isArray(imageArray) && imageArray.length > 0 ? imageArray[0] : null;
      
      subtotal += product.price * item.quantity;
      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: firstImage,
      });
    }

    let discount = 0;
    let couponId: string | null = null;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });
      if (coupon && coupon.isActive && coupon.minOrderValue <= subtotal) {
        couponId = coupon.id;
        discount = coupon.discountType === "PERCENTAGE"
          ? (subtotal * coupon.discountValue) / 100
          : coupon.discountValue;
      }
    }

    const shipping = subtotal >= 500 ? 0 : 49;
    const tax = Math.round((subtotal - discount) * 0.18 * 100) / 100;
    const total = Math.round((subtotal - discount + shipping + tax) * 100) / 100;

    const orderNumber = generateOrderNumber();
    const razorpayOrder = await createRazorpayOrder(total, "INR", orderNumber);

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        orderNumber,
        addressId,
        subtotal,
        discount,
        shipping,
        tax,
        total,
        couponId,
        razorpayOrderId: razorpayOrder.id,
        items: { create: orderItems },
      },
      include: { items: true },
    });

    for (const item of orderItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return apiResponse({
      orderId: order.id,
      orderNumber: order.orderNumber,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    }, 201);
  } catch (error) {
    console.error("Order creation error:", error);
    return apiError("Failed to create order");
  }
}
