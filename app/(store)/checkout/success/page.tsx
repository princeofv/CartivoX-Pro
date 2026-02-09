import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  return (
    <div className="container-fluid py-16">
      <Card className="mx-auto max-w-md border-0 shadow-xl">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="mt-6 text-2xl font-bold">Payment Successful!</h1>
          <p className="mt-2 text-muted-foreground">
            Your order has been placed successfully. You will receive a confirmation email shortly.
          </p>
          <div className="mt-8 flex gap-3">
            <Button asChild>
              <Link href="/account/orders">View Orders</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
