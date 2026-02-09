import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { ScrollReveal } from "@/components/animations";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse all product categories",
};

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="container-fluid py-8">
      <div className="mb-8">
        <h1 className="text-fluid-3xl font-bold">Categories</h1>
        <p className="mt-2 text-muted-foreground">Browse our product categories</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {categories.map((category, index) => (
          <ScrollReveal key={category.id} delay={index * 0.05}>
            <Link
              href={`/products?category=${category.slug}`}
              className="group relative overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30">
                    <span className="text-4xl font-bold text-violet-300 dark:text-violet-700">
                      {category.name[0]}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold group-hover:text-primary transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {category._count.products} products
                </p>
                {category.description && (
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {category.description}
                  </p>
                )}
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-lg font-medium">No categories found</p>
          <p className="text-sm text-muted-foreground">Check back later</p>
        </div>
      )}
    </div>
  );
}
