"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/supabase/auth-context";

const signedOutLinks = [
  { href: "/events", label: "Events" },
  { href: "/sponsors", label: "Discover Sponsors" },
  { href: "/organizer", label: "For Organizers" },
  { href: "/sponsor", label: "For Sponsors" },
  { href: "/requests", label: "Requests" },
];

const roleLinks: Record<string, { href: string; label: string }[]> = {
  organizer: [
    { href: "/dashboard/organizer", label: "Dashboard" },
    { href: "/sponsors", label: "Discover Sponsors" },
    { href: "/requests", label: "Requests" },
  ],
  sponsor: [
    { href: "/dashboard/sponsor", label: "Dashboard" },
    { href: "/events", label: "Events" },
    { href: "/requests", label: "Requests" },
  ],
};

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, loading, role, signOut } = useAuth();

  const links = user && role ? roleLinks[role] : signedOutLinks;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setOpen(false);

  const handleSignOut = async () => {
    closeMenu();
    await signOut();
  };

  const account = loading ? null : user ? (
    <div className="flex items-center gap-3">
      <span className="max-w-40 truncate text-sm text-bone">
        {user.email}
      </span>
      <button
        onClick={handleSignOut}
        className="rounded-full bg-ember px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-bone"
      >
        Sign out
      </button>
    </div>
  ) : (
    <Link
      href="/auth"
      onClick={closeMenu}
      className="rounded-full bg-bone px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-ember"
    >
      Sign in
    </Link>
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-ink/85 backdrop-blur-md border-b border-ink-line"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <Link href="/" className="font-display text-xl tracking-tight">
          SETUVO<span className="text-ember">.</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm transition-colors hover:text-bone ${
                pathname.startsWith(l.href) ? "text-bone" : "text-bone-dim"
              }`}
              onClick={closeMenu}
            >
              {l.label}
            </Link>
          ))}
          {account}
        </div>

        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            className={`h-px w-6 bg-bone transition-transform duration-300 ${
              open ? "translate-y-[3.5px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-px w-6 bg-bone transition-transform duration-300 ${
              open ? "-translate-y-[3.5px] -rotate-45" : ""
            }`}
          />
        </button>
      </nav>

      <div
        className={`overflow-hidden border-ink-line bg-ink/95 backdrop-blur-md transition-all duration-300 md:hidden ${
          open ? "max-h-72 border-b" : "max-h-0"
        }`}
      >
        <div className="flex flex-col gap-1 px-6 py-4">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="py-2 text-bone-dim transition-colors hover:text-bone"
              onClick={closeMenu}
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-2">{account}</div>
        </div>
      </div>
    </header>
  );
}
