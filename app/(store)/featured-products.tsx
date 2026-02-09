import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ui/product-card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/animations";

export async function FeaturedProducts() {
  const productsData = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { category: true },
  });

  // Serialize dates for client components
  const products = productsData.map(product => ({
    ...product,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    category: product.category ? {
      ...product.category,
      createdAt: product.category.createdAt.toISOString(),
      updatedAt: product.category.updatedAt.toISOString(),
    } : undefined,
  }));

  if (products.length === 0) return null;

  return (
    <section className="container-fluid py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-fluid-2xl font-bold">Featured Products</h2>
          <p className="mt-2 text-muted-foreground">Our handpicked favorites</p>
        </div>
        <Button variant="ghost" asChild className="hidden sm:flex">
          <Link href="/products?featured=true">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {products.map((product, index) => (
          <ScrollReveal key={product.id} delay={index * 0.05}>
            <ProductCard product={product} />
          </ScrollReveal>
        ))}
      </div>
      <div className="mt-8 text-center sm:hidden">
        <Button variant="outline" asChild>
          <Link href="/products?featured=true">
            View All Products
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
