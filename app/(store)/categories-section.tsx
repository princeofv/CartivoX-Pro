import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { ScrollReveal } from "@/components/animations";

export async function CategoriesSection() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  if (categories.length === 0) return null;

  return (
    <section className="container-fluid py-16">
      <div className="mb-8">
        <h2 className="text-fluid-2xl font-bold">Shop by Category</h2>
        <p className="mt-2 text-muted-foreground">Find what you&apos;re looking for</p>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {categories.map((category, index) => (
          <ScrollReveal key={category.id} delay={index * 0.05}>
            <Link
              href={`/products?category=${category.slug}`}
              className="group relative overflow-hidden rounded-xl border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
            >
              {category.image && (
                <div className="relative mb-4 h-32 w-full overflow-hidden rounded-lg">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </div>
              )}
              <h3 className="font-semibold">{category.name}</h3>
              <p className="text-sm text-muted-foreground">
                {category._count.products} products
              </p>
            </Link>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
