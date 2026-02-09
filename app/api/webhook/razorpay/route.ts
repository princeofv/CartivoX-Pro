import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!signature) {
      return Response.json({ error: "Missing signature" }, { status: 400 });
    }

    const isValid = verifyWebhookSignature(body, signature);
    if (!isValid) {
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);
    const paymentEntity = event.payload?.payment?.entity;

    if (!paymentEntity) {
      return Response.json({ status: "ok" });
    }

    switch (event.event) {
      case "payment.captured": {
        await prisma.order.updateMany({
          where: { razorpayOrderId: paymentEntity.order_id },
          data: {
            paymentStatus: "PAID",
            status: "CONFIRMED",
            razorpayPaymentId: paymentEntity.id,
          },
        });
        break;
      }
      case "payment.failed": {
        await prisma.order.updateMany({
          where: { razorpayOrderId: paymentEntity.order_id },
          data: { paymentStatus: "FAILED", status: "CANCELLED" },
        });
        break;
      }
      case "refund.created":
      case "refund.processed": {
        await prisma.order.updateMany({
          where: { razorpayOrderId: paymentEntity.order_id },
          data: { paymentStatus: "REFUNDED" },
        });
        break;
      }
    }

    return Response.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook error:", error);
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
