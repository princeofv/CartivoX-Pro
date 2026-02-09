import Razorpay from "razorpay";
import crypto from "crypto";

// ── Razorpay Instance ────────────────────────
export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// ── Create Order ─────────────────────────────
export async function createRazorpayOrder(
  amount: number,
  currency: string = "INR",
  receipt: string
) {
  const order = await razorpay.orders.create({
    amount: Math.round(amount * 100), // Amount in paise
    currency,
    receipt,
    payment_capture: true,
  });
  return order;
}

// ── Verify Payment Signature ─────────────────
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(signature)
  );
}

// ── Verify Webhook Signature ─────────────────
export function verifyWebhookSignature(
  body: string,
  signature: string
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(signature)
    );
  } catch {
    return false;
  }
}
