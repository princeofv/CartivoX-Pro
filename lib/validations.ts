import { z } from "zod";

// ── Auth Schemas ─────────────────────────────
export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// ── Address Schema ───────────────────────────
export const addressSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Enter a valid phone number"),
  street: z.string().min(5, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  zipCode: z.string().min(5, "ZIP code is required"),
  country: z.string().default("India"),
  isDefault: z.boolean().default(false),
});

// ── Product Schema ───────────────────────────
export const productSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().positive("Price must be positive"),
  compareAt: z.coerce.number().optional().nullable(),
  image: z.string()
    .min(1, "Image URL is required")
    .regex(/^https?:\/\/images\.unsplash\.com\//, "Only images.unsplash.com URLs are allowed"),
  images: z.string().min(1, "At least one image URL is required"),
  categoryId: z.string().min(1, "Category is required"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  sku: z.string().min(1, "SKU is required"),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  tags: z.string().optional().nullable(),
  weight: z.coerce.number().optional().nullable(),
  dimensions: z.string().optional().nullable(),
});

// ── Category Schema ──────────────────────────
export const categorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

// ── Coupon Schema ────────────────────────────
export const couponSchema = z.object({
  code: z.string().min(3, "Coupon code is required").toUpperCase(),
  description: z.string().optional().nullable(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().positive("Discount value must be positive"),
  minOrderValue: z.coerce.number().min(0).default(0),
  maxDiscount: z.coerce.number().optional().nullable(),
  usageLimit: z.coerce.number().int().optional().nullable(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().optional().nullable(),
});

// ── Profile Schema ───────────────────────────
export const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional().nullable(),
});

// ── Checkout Schema ──────────────────────────
export const checkoutSchema = z.object({
  addressId: z.string().min(1, "Please select a delivery address"),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
});

// ── Type Exports ─────────────────────────────
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type AddressFormData = z.infer<typeof addressSchema>;
export type ProductFormData = z.infer<typeof productSchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;
export type CouponFormData = z.infer<typeof couponSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type CheckoutFormData = z.infer<typeof checkoutSchema>;
