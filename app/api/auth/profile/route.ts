import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { name, phone } = body;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name, phone },
      select: { id: true, name: true, email: true, phone: true },
    });

    return apiResponse(updated);
  } catch {
    return apiError("Failed to update profile");
  }
}
