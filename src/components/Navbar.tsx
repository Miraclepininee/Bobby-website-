import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/business';

const NAV_LINKS = [
  { label: 'Services', to: '/services' },
  { label: 'Snow & Ice', to: '/snow' },
  { label: 'Fleet', to: '/fleet' },
  { label: 'Our Work', to: '/work' },
  { label: 'About', to: '/about' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-lg font-bold tracking-tight text-pine whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {BUSINESS_INFO.shortBrand}
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  isActive
                    ? 'text-pine border-kubota'
                    : 'text-ink-muted border-transparent hover:text-pine hover:border-hairline-strong'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/book"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors whitespace-nowrap shrink-0"
          >
            Book Estimate
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-pine border border-hairline hover:bg-surface-muted transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-surface border-t border-hairline px-5 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `py-3 text-base font-medium border-b border-hairline/70 last:border-b-0 ${
                    isActive ? 'text-kubota' : 'text-ink hover:text-kubota'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/service-area"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base font-medium text-ink hover:text-kubota border-b border-hairline/70"
            >
              Service Area
            </Link>
            <Link
              to="/book"
              onClick={() => setMobileOpen(false)}
              className="mt-3 w-full text-center py-3 px-5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors"
            >
              Book Estimate
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
