import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CheckoutFailedPage() {
  return (
    <div className="container-fluid py-16">
      <Card className="mx-auto max-w-md border-0 shadow-xl">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
          <h1 className="mt-6 text-2xl font-bold">Payment Failed</h1>
          <p className="mt-2 text-muted-foreground">
            Something went wrong with your payment. Please try again or contact support.
          </p>
          <div className="mt-8 flex gap-3">
            <Button asChild>
              <Link href="/checkout">Try Again</Link>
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
