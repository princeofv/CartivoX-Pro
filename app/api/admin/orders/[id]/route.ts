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
    const { status } = await request.json();

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });

    return apiResponse(order);
  } catch {
    return apiError("Failed to update order");
  }
}
