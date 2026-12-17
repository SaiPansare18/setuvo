import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import SmoothScroll from "@/components/animations/SmoothScroll";
import AuthCard from "./AuthCard";

export const instant = false;

export default function AuthPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1 pt-32">
        <div className="mx-auto max-w-md px-6 pb-24">
          <p className="font-display text-center text-4xl">
            Welcome to SETUVO
          </p>
          <p className="mt-3 text-center text-sm text-bone-dim">
            One account, both sides of the platform. Organizers list events;
            sponsors back them.
          </p>
          <div className="mt-10">
            <Suspense
              fallback={
                <div className="h-96 animate-pulse rounded-2xl border border-ink-line bg-ink-soft" />
              }
            >
              <AuthCard />
            </Suspense>
          </div>
          <p className="mt-6 text-center text-sm text-bone-dim">
            Just browsing?{" "}
            <Link href="/events" className="text-ember hover:underline">
              Explore events instead
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
