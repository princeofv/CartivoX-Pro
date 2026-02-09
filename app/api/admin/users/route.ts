import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    });

    return apiResponse(users);
  } catch {
    return apiError("Failed to fetch users");
  }
}
