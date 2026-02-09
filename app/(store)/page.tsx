import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatCurrency, calculateDiscountPercent, parseJSON } from "@/lib/utils";
import { ProductCardSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Truck, Shield, Headphones } from "lucide-react";
import { HeroSection } from "./hero-section";
import { FeaturedProducts } from "./featured-products";
import { CategoriesSection } from "./categories-section";

export default async function HomePage() {
  return (
    <div>
      <HeroSection />
      <Suspense fallback={<FeaturedProductsSkeleton />}>
        <FeaturedProducts />
      </Suspense>
      <FeaturesSection />
      <Suspense fallback={<div className="container-fluid py-16"><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><ProductCardSkeleton key={i}/>)}</div></div>}>
        <CategoriesSection />
      </Suspense>
      <CTASection />
    </div>
  );
}

function FeaturedProductsSkeleton() {
  return (
    <section className="container-fluid py-16">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    { icon: Truck, title: "Free Shipping", description: "On orders over ₹999" },
    { icon: Shield, title: "Secure Payments", description: "100% protected" },
    { icon: Headphones, title: "24/7 Support", description: "Always here to help" },
    { icon: Sparkles, title: "Premium Quality", description: "Curated products" },
  ];

  return (
    <section className="border-y bg-muted/30">
      <div className="container-fluid py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-3 text-sm font-semibold">{feature.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="container-fluid py-16 md:py-24">
      <div className="relative overflow-hidden rounded-2xl gradient-primary px-6 py-16 text-center text-white md:px-16">
        <div className="relative z-10 mx-auto max-w-2xl">
          <h2 className="text-fluid-3xl font-bold">Ready to Get Started?</h2>
          <p className="mt-4 text-lg text-white/80">
            Join thousands of happy customers. Start shopping today.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button size="xl" variant="secondary" asChild>
              <Link href="/products">
                Browse Products
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
              <Link href="/register">Create Account</Link>
            </Button>
          </div>
        </div>
        {/* Background decoration */}
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      </div>
    </section>
  );
}
