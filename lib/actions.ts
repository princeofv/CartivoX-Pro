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
  const compareAt = formData.get("compareAt")
    ? parseFloat(formData.get("compareAt") as string)
    : null;
  const image = (formData.get("image") as string) || "";
  const categoryId = formData.get("categoryId") as string;
  const stock = parseInt(formData.get("stock") as string) || 0;
  const sku = (formData.get("sku") as string) || `SKU-${Date.now()}`;
  const isFeatured = formData.get("isFeatured") === "true";
  const isActive = formData.get("isActive") !== "false";

  if (!categoryId) throw new Error("Category is required");

  await prisma.product.create({
    data: {
      name,
      slug: slugify(name),
      description: description || "",
      price,
      compareAt,
      images: JSON.stringify(image ? [image] : []),
      categoryId,
      stock,
      sku,
      isFeatured,
      isActive,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function updateProduct(id: string, formData: FormData) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  const name = formData.get("name") as string;
  const image = (formData.get("image") as string) || "";
  const categoryIdValue = formData.get("categoryId") as string;

  const updateData: any = {
    name,
    slug: slugify(name),
    description: (formData.get("description") as string) || "",
    price: parseFloat(formData.get("price") as string),
    compareAt: formData.get("compareAt")
      ? parseFloat(formData.get("compareAt") as string)
      : null,
    images: JSON.stringify(image ? [image] : []),
    stock: parseInt(formData.get("stock") as string) || 0,
    sku: (formData.get("sku") as string) || undefined,
    isFeatured: formData.get("isFeatured") === "true",
    isActive: formData.get("isActive") !== "false",
  };

  if (categoryIdValue) {
    updateData.categoryId = categoryIdValue;
  }

  await prisma.product.update({
    where: { id },
    data: updateData,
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
  minOrderValue?: number;
  usageLimit?: number;
  expiresAt?: string;
}) {
  const user = await requireAdmin();
  if (!user) throw new Error("Forbidden");

  await prisma.coupon.create({
    data: {
      code: data.code.toUpperCase(),
      discountType: data.discountType,
      discountValue: data.discountValue,
      minOrderValue: data.minOrderValue || 0,
      usageLimit: data.usageLimit || null,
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
    minOrderValue?: number;
    usageLimit?: number;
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
  if (data.minOrderValue !== undefined) updateData.minOrderValue = data.minOrderValue;
  if (data.usageLimit !== undefined) updateData.usageLimit = data.usageLimit;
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
