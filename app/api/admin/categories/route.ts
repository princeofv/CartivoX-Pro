import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify, apiResponse, apiError } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    if (!user) return apiError("Forbidden", 403);

    const { name, image, description } = await request.json();

    const category = await prisma.category.create({
      data: {
        name,
        slug: slugify(name),
        image: image || null,
        description: description || null,
      },
    });

    return apiResponse(category, 201);
  } catch {
    return apiError("Failed to create category");
  }
}
