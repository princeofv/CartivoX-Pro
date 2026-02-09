import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        items: true,
      },
    });

    return apiResponse(orders);
  } catch {
    return apiError("Failed to fetch orders");
  }
}
