"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { revalidatePath } from "next/cache";

// ─── Product Actions ─────────────────────────────────────────────────

export async function createProduct(formData: FormData) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const compareAtPrice = formData.get("compareAtPrice")
    ? parseFloat(formData.get("compareAtPrice") as string)
    : null;
  const image = (formData.get("image") as string) || null;
  const categoryId = (formData.get("categoryId") as string) || null;
  const stock = parseInt(formData.get("stock") as string) || 0;
  const isFeatured = formData.get("isFeatured") === "true";
  const isArchived = formData.get("isArchived") === "true";

  await prisma.product.create({
    data: {
      name,
      slug: slugify(name),
      description: description || "",
      price,
      compareAtPrice,
      image,
      images: [],
      categoryId,
      stock,
      isFeatured,
      isArchived,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function updateProduct(id: string, formData: FormData) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  const name = formData.get("name") as string;

  await prisma.product.update({
    where: { id },
    data: {
      name,
      slug: slugify(name),
      description: (formData.get("description") as string) || "",
      price: parseFloat(formData.get("price") as string),
      compareAtPrice: formData.get("compareAtPrice")
        ? parseFloat(formData.get("compareAtPrice") as string)
        : null,
      image: (formData.get("image") as string) || null,
      categoryId: (formData.get("categoryId") as string) || null,
      stock: parseInt(formData.get("stock") as string) || 0,
      isFeatured: formData.get("isFeatured") === "true",
      isArchived: formData.get("isArchived") === "true",
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function deleteProduct(id: string) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  await prisma.product.delete({ where: { id } });

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

// ─── Category Actions ────────────────────────────────────────────────

export async function createCategory(data: {
  name: string;
  image?: string;
  description?: string;
}) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  await prisma.category.create({
    data: {
      name: data.name,
      slug: slugify(data.name),
      image: data.image || null,
      description: data.description || null,
    },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

export async function updateCategory(
  id: string,
  data: { name?: string; image?: string; description?: string }
) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  const updateData: Record<string, unknown> = {};
  if (data.name) {
    updateData.name = data.name;
    updateData.slug = slugify(data.name);
  }
  if (data.image !== undefined) updateData.image = data.image || null;
  if (data.description !== undefined)
    updateData.description = data.description || null;

  await prisma.category.update({ where: { id }, data: updateData });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

export async function deleteCategory(id: string) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  await prisma.category.delete({ where: { id } });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

// ─── Coupon Actions ──────────────────────────────────────────────────

export async function createCoupon(data: {
  code: string;
  discountType: string;
  discountValue: number;
  minPurchase?: number;
  maxUses?: number;
  expiresAt?: string;
}) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  await prisma.coupon.create({
    data: {
      code: data.code.toUpperCase(),
      discountType: data.discountType,
      discountValue: data.discountValue,
      minPurchase: data.minPurchase || 0,
      maxUses: data.maxUses || 0,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
    },
  });

  revalidatePath("/admin/coupons");
}

export async function updateCoupon(
  id: string,
  data: {
    code?: string;
    discountType?: string;
    discountValue?: number;
    minPurchase?: number;
    maxUses?: number;
    isActive?: boolean;
    expiresAt?: string | null;
  }
) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  const updateData: Record<string, unknown> = {};
  if (data.code) updateData.code = data.code.toUpperCase();
  if (data.discountType) updateData.discountType = data.discountType;
  if (data.discountValue !== undefined)
    updateData.discountValue = data.discountValue;
  if (data.minPurchase !== undefined) updateData.minPurchase = data.minPurchase;
  if (data.maxUses !== undefined) updateData.maxUses = data.maxUses;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.expiresAt !== undefined)
    updateData.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;

  await prisma.coupon.update({ where: { id }, data: updateData });

  revalidatePath("/admin/coupons");
}

export async function deleteCoupon(id: string) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  await prisma.coupon.delete({ where: { id } });

  revalidatePath("/admin/coupons");
}

// ─── Order Actions ───────────────────────────────────────────────────

export async function updateOrderStatus(id: string, status: string) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  await prisma.order.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/admin/orders");
}

// ─── Profile Actions ─────────────────────────────────────────────────

export async function updateProfile(data: { name: string; phone?: string }) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: data.name,
      phone: data.phone || null,
    },
  });

  revalidatePath("/account/profile");
}
