import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...\n");

  // ─── Admin User ──────────────────────────
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@cartivox.com" },
    update: {},
    create: {
      email: "admin@cartivox.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // ─── Customer User ──────────────────────────
  const customerPassword = await bcrypt.hash("customer123", 12);
  const customer = await prisma.user.upsert({
    where: { email: "customer@cartivox.com" },
    update: {},
    create: {
      email: "customer@cartivox.com",
      name: "John Doe",
      password: customerPassword,
      role: "CUSTOMER",
      phone: "+91 9876543210",
    },
  });
  console.log("✅ Customer user created:", customer.email);

  // ─── Address for Customer ──────────────────
  await prisma.address.create({
    data: {
      userId: customer.id,
      name: "John Doe",
      phone: "+91 9876543210",
      street: "123 MG Road, Indiranagar",
      city: "Bangalore",
      state: "Karnataka",
      zipCode: "560038",
      isDefault: true,
    },
  });
  console.log("✅ Address created for customer");

  // ─── Categories ─────────────────────────────
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: "electronics" },
      update: {
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400",
      },
      create: {
        name: "Electronics",
        slug: "electronics",
        description: "Latest gadgets and electronic devices",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400",
      },
    }),
    prisma.category.upsert({
      where: { slug: "fashion" },
      update: {
        image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400",
      },
      create: {
        name: "Fashion",
        slug: "fashion",
        description: "Trendy clothing and accessories",
        image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400",
      },
    }),
    prisma.category.upsert({
      where: { slug: "home-living" },
      update: {
        image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400",
      },
      create: {
        name: "Home & Living",
        slug: "home-living",
        description: "Beautiful home decor and essentials",
        image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400",
      },
    }),
    prisma.category.upsert({
      where: { slug: "sports" },
      update: {
        image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400",
      },
      create: {
        name: "Sports",
        slug: "sports",
        description: "Sports equipment and activewear",
        image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400",
      },
    }),
    prisma.category.upsert({
      where: { slug: "books" },
      update: {
        image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400",
      },
      create: {
        name: "Books",
        slug: "books",
        description: "Best sellers and new releases",
        image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400",
      },
    }),
    prisma.category.upsert({
      where: { slug: "beauty" },
      update: {
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400",
      },
      create: {
        name: "Beauty",
        slug: "beauty",
        description: "Skincare, makeup and personal care",
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400",
      },
    }),
  ]);
  console.log(`✅ ${categories.length} categories created`);

  // ─── Products ──────────────────────────────
  const products = [
    {
      name: "Wireless Noise-Cancelling Headphones",
      slug: "wireless-noise-cancelling-headphones",
      description: "Premium wireless headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio. Features adaptive sound control and comfortable over-ear design perfect for music lovers and professionals alike.",
      price: 4999,
      compareAt: 7999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"]),
      categoryId: categories[0].id,
      stock: 50,
      sku: "WHNC-001",
      rating: 4.5,
      reviewCount: 128,
      isFeatured: true,
    },
    {
      name: "Smart Watch Pro Max",
      slug: "smart-watch-pro-max",
      description: "Advanced smartwatch with health monitoring, GPS tracking, and 5-day battery life. Water-resistant with AMOLED display and customizable watch faces.",
      price: 12999,
      compareAt: 18999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"]),
      categoryId: categories[0].id,
      stock: 30,
      sku: "SWPM-002",
      rating: 4.7,
      reviewCount: 87,
      isFeatured: true,
    },
    {
      name: "Organic Cotton T-Shirt",
      slug: "organic-cotton-t-shirt",
      description: "Ultra-soft organic cotton t-shirt with a relaxed fit. Sustainably sourced and ethically made. Available in multiple colors.",
      price: 899,
      compareAt: 1499,
      images: JSON.stringify(["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600"]),
      categoryId: categories[1].id,
      stock: 200,
      sku: "OCT-003",
      rating: 4.3,
      reviewCount: 256,
      isFeatured: true,
    },
    {
      name: "Premium Leather Jacket",
      slug: "premium-leather-jacket",
      description: "Handcrafted genuine leather jacket with a timeless design. Features YKK zippers, inner pockets, and a silk lining for ultimate comfort and style.",
      price: 8999,
      compareAt: 14999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600"]),
      categoryId: categories[1].id,
      stock: 15,
      sku: "PLJ-004",
      rating: 4.8,
      reviewCount: 42,
      isFeatured: true,
    },
    {
      name: "Minimalist Desk Lamp",
      slug: "minimalist-desk-lamp",
      description: "Elegant LED desk lamp with touch controls and adjustable brightness. USB charging port and flexible gooseneck design.",
      price: 2499,
      compareAt: 3999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600"]),
      categoryId: categories[2].id,
      stock: 75,
      sku: "MDL-005",
      rating: 4.4,
      reviewCount: 93,
      isFeatured: false,
    },
    {
      name: "Ceramic Plant Pot Set",
      slug: "ceramic-plant-pot-set",
      description: "Set of 3 handmade ceramic plant pots in minimalist design. Includes drainage holes and bamboo trays. Perfect for succulents and herbs.",
      price: 1599,
      compareAt: 2499,
      images: JSON.stringify(["https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=600"]),
      categoryId: categories[2].id,
      stock: 60,
      sku: "CPPS-006",
      rating: 4.6,
      reviewCount: 67,
      isFeatured: false,
    },
    {
      name: "Yoga Mat Premium",
      slug: "yoga-mat-premium",
      description: "Extra thick non-slip yoga mat with alignment lines. Made from eco-friendly TPE material. Includes carrying strap.",
      price: 1999,
      compareAt: 2999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600"]),
      categoryId: categories[3].id,
      stock: 100,
      sku: "YMP-007",
      rating: 4.5,
      reviewCount: 182,
      isFeatured: true,
    },
    {
      name: "Running Shoes Ultra Boost",
      slug: "running-shoes-ultra-boost",
      description: "Lightweight running shoes with responsive cushioning and breathable mesh upper. Engineered for maximum performance and comfort.",
      price: 5499,
      compareAt: 8999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=600"]),
      categoryId: categories[3].id,
      stock: 45,
      sku: "RSUB-008",
      rating: 4.7,
      reviewCount: 312,
      isFeatured: true,
    },
    {
      name: "The Art of Programming",
      slug: "the-art-of-programming",
      description: "A comprehensive guide to software engineering best practices. Covers design patterns, clean code principles, and system design.",
      price: 599,
      compareAt: 999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600"]),
      categoryId: categories[4].id,
      stock: 500,
      sku: "TAOP-009",
      rating: 4.9,
      reviewCount: 1024,
      isFeatured: false,
    },
    {
      name: "Vitamin C Serum",
      slug: "vitamin-c-serum",
      description: "Brightening vitamin C serum with hyaluronic acid. Reduces dark spots and evens skin tone. Dermatologist tested and cruelty-free.",
      price: 799,
      compareAt: 1299,
      images: JSON.stringify(["https://images.unsplash.com/photo-1519864600265-abb23847ef2c?w=600"]),
      categoryId: categories[5].id,
      stock: 150,
      sku: "VCS-010",
      rating: 4.6,
      reviewCount: 198,
      isFeatured: true,
    },
    {
      name: "Bluetooth Speaker Portable",
      slug: "bluetooth-speaker-portable",
      description: "Waterproof portable bluetooth speaker with 360° sound. 12-hour battery life and built-in microphone for hands-free calls.",
      price: 2999,
      compareAt: 4499,
      images: JSON.stringify(["https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=600"]),
      categoryId: categories[0].id,
      stock: 80,
      sku: "BSP-011",
      rating: 4.4,
      reviewCount: 156,
      isFeatured: false,
    },
    {
      name: "Linen Throw Blanket",
      slug: "linen-throw-blanket",
      description: "Luxuriously soft linen throw blanket. Pre-washed for extra softness. Perfect for cozy evenings. Available in neutral tones.",
      price: 3499,
      compareAt: 4999,
      images: JSON.stringify(["https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=600"]),
      categoryId: categories[2].id,
      stock: 40,
      sku: "LTB-012",
      rating: 4.8,
      reviewCount: 89,
      isFeatured: false,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        images: product.images,
        price: product.price,
        compareAt: product.compareAt,
        stock: product.stock,
      },
      create: product,
    });
  }
  console.log(`✅ ${products.length} products created`);

  // ─── Coupons ───────────────────────────────
  const coupons = [
    {
      code: "WELCOME10",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderValue: 500,
      usageLimit: 1000,
      isActive: true,
    },
    {
      code: "FLAT200",
      discountType: "FIXED",
      discountValue: 200,
      minOrderValue: 1000,
      usageLimit: 500,
      isActive: true,
    },
    {
      code: "SUMMER25",
      discountType: "PERCENTAGE",
      discountValue: 25,
      minOrderValue: 2000,
      isActive: true,
      expiresAt: new Date("2025-09-30"),
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }
  console.log(`✅ ${coupons.length} coupons created`);
  console.log("\n🎉 Seeding complete!");
  console.log("\n📋 Demo Credentials:");
  console.log("   Admin:    admin@cartivox.com / admin123");
  console.log("   Customer: customer@cartivox.com / customer123");
  console.log("   Coupons:  WELCOME10, FLAT200, SUMMER25");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
