import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-spice-pattern px-4 text-center">
      <div className="max-w-md rounded-2xl border border-sand-300 bg-card p-8 shadow-warm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
          404 &bull; Shelf Not Found
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700">
          This Spice Jar Isn&apos;t Here
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cinnamon-500">
          The page you are looking for may have moved or is not part of our current
          pantry selection.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Return to Home
          </Link>
        </Button>
      </div>
    </main>
  );
}
