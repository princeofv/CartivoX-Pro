import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: NextRequest, { params }: Props) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { id } = await params;
    await prisma.address.delete({ where: { id, userId: user.id } });
    return apiResponse({ success: true });
  } catch {
    return apiError("Failed to delete address");
  }
}

export async function PATCH(request: NextRequest, { params }: Props) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { id } = await params;
    const body = await request.json();

    const address = await prisma.address.update({
      where: { id, userId: user.id },
      data: body,
    });

    return apiResponse(address);
  } catch {
    return apiError("Failed to update address");
  }
}
