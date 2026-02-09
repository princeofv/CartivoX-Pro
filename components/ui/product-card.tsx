"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store";
import { formatCurrency, calculateDiscountPercent, parseJSON } from "@/lib/utils";
import { toast } from "sonner";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCartStore();
  const images = parseJSON<string[]>(product.images, []);
  const mainImage = images && images.length > 0 && images[0] ? images[0] : "/placeholder.jpg";
  const discountPercent = product.compareAt
    ? calculateDiscountPercent(product.price, product.compareAt)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      compareAt: product.compareAt,
      image: mainImage,
      quantity: 1,
      stock: product.stock,
      slug: product.slug,
    });

    toast.success(`${product.name} added to cart`);
    openCart();
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        href={`/products/${product.slug}`}
        className="group block overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:shadow-lg"
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />
          {/* Badges */}
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {discountPercent > 0 && (
              <Badge variant="destructive" className="text-[10px]">
                -{discountPercent}%
              </Badge>
            )}
            {product.stock <= 0 && (
              <Badge variant="secondary" className="text-[10px]">
                Out of Stock
              </Badge>
            )}
          </div>
          {/* Quick Add */}
          <div className="absolute bottom-2 right-2 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              size="icon"
              className="h-9 w-9 rounded-full shadow-lg"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3 sm:p-4">
          <p className="text-xs text-muted-foreground">{product.category?.name}</p>
          <h3 className="mt-1 text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          {/* Rating */}
          {product.rating > 0 && (
            <div className="mt-1 flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs text-muted-foreground">
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>
          )}
          {/* Price */}
          <div className="mt-2 flex items-center gap-2">
            <span className="text-sm font-bold">
              {formatCurrency(product.price)}
            </span>
            {product.compareAt && product.compareAt > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatCurrency(product.compareAt)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
