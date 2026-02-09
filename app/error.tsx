"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <div className="text-center">
        <AlertTriangle className="mx-auto h-16 w-16 text-destructive/60" />
        <h2 className="mt-6 text-2xl font-bold">Something went wrong</h2>
        <p className="mt-2 text-muted-foreground max-w-md mx-auto">
          We encountered an unexpected error. Please try again or go back to the
          homepage.
        </p>
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button onClick={reset}>Try Again</Button>
          <Button variant="outline" asChild>
            <Link href="/">Go Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
