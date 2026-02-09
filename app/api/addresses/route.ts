import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return apiResponse(addresses);
  } catch {
    return apiError("Failed to fetch addresses");
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { name, phone, street, city, state, zipCode } = body;

    const address = await prisma.address.create({
      data: { userId: user.id, name, phone, street, city, state, zipCode },
    });

    return apiResponse(address, 201);
  } catch {
    return apiError("Failed to create address");
  }
}
