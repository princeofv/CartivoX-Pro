"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CreditCard, MapPin, Tag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/store";
import { formatCurrency } from "@/lib/utils";
import { addressSchema, type AddressFormData } from "@/lib/validations";
import { FadeIn } from "@/components/animations";
import type { Address } from "@/types";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { items, getSubtotal, getTotal, discount, couponCode, clearCart, applyCoupon, removeCoupon } = useCartStore();
  const [couponInput, setCouponInput] = useState("");
  const [processingPayment, setProcessingPayment] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showNewAddress, setShowNewAddress] = useState(false);

  const subtotal = getSubtotal();
  const shipping = subtotal > 999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = getTotal() + shipping + tax;

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  // Fetch addresses
  const { data: addresses } = useQuery<Address[]>({
    queryKey: ["addresses"],
    queryFn: async () => {
      const res = await fetch("/api/addresses");
      const json = await res.json();
      return json.data || [];
    },
  });

  useEffect(() => {
    if (addresses?.length && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddr.id);
    }
  }, [addresses, selectedAddressId]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
  });

  // Create new address
  const createAddressMutation = useMutation({
    mutationFn: async (data: AddressFormData) => {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setSelectedAddressId(data.data.id);
      setShowNewAddress(false);
      reset();
      toast.success("Address added");
    },
  });

  // Apply coupon
  const applyCouponMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      return res.json();
    },
    onSuccess: (data) => {
      applyCoupon(data.coupon.code, data.discount);
      toast.success(`Coupon applied! You save ${formatCurrency(data.discount)}`);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  // Process payment
  const handlePayment = async () => {
    if (!selectedAddressId) {
      toast.error("Please select a delivery address");
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setProcessingPayment(true);
    try {
      // Create order on server
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddressId,
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
            price: item.price,
            name: item.name,
            image: item.image,
          })),
          couponCode,
          subtotal,
          discount,
          tax,
          shipping,
          total,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create order");
      }

      const { razorpayOrder, orderId } = await res.json();

      // Open Razorpay
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "CartivoX Pro",
        description: "Order Payment",
        order_id: razorpayOrder.id,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const verifyRes = await fetch("/api/orders/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            if (verifyRes.ok) {
              clearCart();
              queryClient.invalidateQueries({ queryKey: ["orders"] });
              router.push(`/checkout/success?orderId=${orderId}`);
            } else {
              router.push(`/checkout/failed?orderId=${orderId}`);
            }
          } catch {
            toast.error("Payment verification failed");
          }
        },
        modal: {
          ondismiss: () => setProcessingPayment(false),
        },
        prefill: {},
        theme: { color: "#7c3aed" },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Payment failed");
    } finally {
      setProcessingPayment(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-fluid py-16 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add some items to proceed</p>
        <Button className="mt-4" asChild>
          <a href="/products">Browse Products</a>
        </Button>
      </div>
    );
  }

  return (
    <FadeIn>
      <div className="container-fluid py-8">
        <h1 className="text-fluid-2xl font-bold mb-8">Checkout</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left: Address & Coupon */}
          <div className="lg:col-span-2 space-y-6">
            {/* Addresses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                {addresses && addresses.length > 0 && !showNewAddress ? (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                          selectedAddressId === addr.id
                            ? "border-primary bg-primary/5"
                            : "hover:bg-accent"
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={addr.id}
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-medium">{addr.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {addr.street}, {addr.city}, {addr.state} - {addr.zipCode}
                          </p>
                          <p className="text-sm text-muted-foreground">{addr.phone}</p>
                        </div>
                      </label>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowNewAddress(true)}
                    >
                      + Add New Address
                    </Button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit((data) => createAddressMutation.mutate(data))}
                    className="space-y-4"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label>Full Name</Label>
                        <Input {...register("name")} error={errors.name?.message} />
                      </div>
                      <div>
                        <Label>Phone</Label>
                        <Input {...register("phone")} error={errors.phone?.message} />
                      </div>
                    </div>
                    <div>
                      <Label>Street Address</Label>
                      <Input {...register("street")} error={errors.street?.message} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <Label>City</Label>
                        <Input {...register("city")} error={errors.city?.message} />
                      </div>
                      <div>
                        <Label>State</Label>
                        <Input {...register("state")} error={errors.state?.message} />
                      </div>
                      <div>
                        <Label>ZIP Code</Label>
                        <Input {...register("zipCode")} error={errors.zipCode?.message} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" loading={createAddressMutation.isPending}>
                        Save Address
                      </Button>
                      {addresses && addresses.length > 0 && (
                        <Button type="button" variant="outline" onClick={() => setShowNewAddress(false)}>
                          Cancel
                        </Button>
                      )}
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>

            {/* Coupon */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Coupon Code
                </CardTitle>
              </CardHeader>
              <CardContent>
                {couponCode ? (
                  <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/20">
                    <div>
                      <p className="text-sm font-medium text-green-700 dark:text-green-400">
                        Coupon &ldquo;{couponCode}&rdquo; applied
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-500">
                        You save {formatCurrency(discount)}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={removeCoupon}>
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <Button
                      onClick={() => applyCouponMutation.mutate(couponInput)}
                      loading={applyCouponMutation.isPending}
                      disabled={!couponInput}
                    >
                      Apply
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right: Order Summary */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground line-clamp-1">
                      {item.name} × {item.quantity}
                    </span>
                    <span>{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}

                <Separator />

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (18% GST)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>

                <Button
                  className="w-full mt-4"
                  size="lg"
                  variant="gradient"
                  onClick={handlePayment}
                  disabled={processingPayment || !selectedAddressId}
                >
                  {processingPayment ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay {formatCurrency(total)}
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-muted-foreground mt-2">
                  Secured by Razorpay. Your payment info is protected.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}
