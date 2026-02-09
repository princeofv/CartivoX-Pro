"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store";
import { toast } from "sonner";

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    price: number;
    compareAt: number | null;
    stock: number;
    slug: string;
  };
  images: string[];
}

export function AddToCartButton({ product, images }: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem, openCart } = useCartStore();

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      compareAt: product.compareAt,
      image: images[0] || "/placeholder.jpg",
      quantity,
      stock: product.stock,
      slug: product.slug,
    });
    toast.success(`Added ${quantity}x ${product.name} to cart`);
    openCart();
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      {/* Quantity Selector */}
      <div className="flex items-center rounded-lg border">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-r-none"
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
          disabled={quantity <= 1}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="flex h-10 w-14 items-center justify-center text-sm font-medium border-x">
          {quantity}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-l-none"
          onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
          disabled={quantity >= product.stock}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Add to Cart Button */}
      <motion.div className="flex-1" whileTap={{ scale: 0.98 }}>
        <Button
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          size="lg"
          variant="gradient"
          className="w-full"
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </motion.div>
    </div>
  );
}
