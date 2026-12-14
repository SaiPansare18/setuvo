import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-ink-line bg-ink">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div>
            <p className="font-display text-2xl">
              SETUVO<span className="text-ember">.</span>
            </p>
            <p className="mt-3 max-w-xs text-sm text-bone-dim">
              The bridge between events that need backing and brands that need
              presence.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-bone-dim">
                Platform
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <Link href="/events" className="hover:text-ember">
                    Discover events
                  </Link>
                </li>
                <li>
                  <Link href="/sponsors" className="hover:text-ember">
                    Discover sponsors
                  </Link>
                </li>
                <li>
                  <Link href="/requests" className="hover:text-ember">
                    Sponsorship requests
                  </Link>
                </li>
                <li>
                  <Link href="/organizer" className="hover:text-ember">
                    List an event
                  </Link>
                </li>
                <li>
                  <Link href="/sponsor" className="hover:text-ember">
                    Sponsor brief
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-bone-dim">
                Account
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <Link href="/auth" className="hover:text-ember">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/auth?mode=organizer" className="hover:text-ember">
                    Organizer sign-up
                  </Link>
                </li>
                <li>
                  <Link href="/auth?mode=sponsor" className="hover:text-ember">
                    Sponsor sign-up
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-bone-dim">
                Categories
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <Link href="/events?category=music" className="hover:text-ember">
                    Music
                  </Link>
                </li>
                <li>
                  <Link href="/events?category=tech" className="hover:text-ember">
                    Tech
                  </Link>
                </li>
                <li>
                  <Link href="/events?category=sports" className="hover:text-ember">
                    Sports
                  </Link>
                </li>
                <li>
                  <Link href="/events?category=cultural" className="hover:text-ember">
                    Cultural
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-ink-line pt-6 text-xs text-bone-dim sm:flex-row sm:justify-between">
          <p>© 2026 SETUVO. All rights reserved.</p>
          <p>Currently in demonstration mode — data shown is illustrative.</p>
        </div>
      </div>
    </footer>
  );
}
