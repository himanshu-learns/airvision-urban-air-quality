import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ModelStatusBadge } from './ModelStatusBadge';

const NAV_LINKS = [
  { href: '#dashboard', label: 'Dashboard' },
  { href: '#predict', label: 'Prediction' },
  { href: '#analytics', label: 'Analytics' },
  { href: '#models', label: 'Models' },
  { href: '#dataset', label: 'Dataset' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 border-b border-stone-200/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Editorial Brand Wordmark */}
        <a
          href="#hero"
          className="font-display text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-700 rounded-sm"
        >
          AIRVISION
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 underline-offset-8 hover:underline decoration-teal-700/50 focus-visible:outline-2 focus-visible:outline-teal-700 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Shared Live Health Status + Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden lg:flex items-center">
            <ModelStatusBadge compact />
          </div>
          <a
            href="#predict"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Predict C6H6
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-300 text-stone-700 hover:text-stone-950 hover:border-stone-400 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-stone-200 bg-[#FAF8F5] px-4 py-3 space-y-1.5"
        >
          <div className="px-3 py-2 border-b border-stone-200/80 mb-1">
            <ModelStatusBadge compact />
          </div>
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleLinkClick}
              className="block px-3 py-2 text-sm font-medium text-stone-700 hover:text-stone-950 hover:bg-stone-200/50 rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#predict"
            onClick={handleLinkClick}
            className="block text-center mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
          >
            Predict C6H6
          </a>
        </nav>
      )}
    </header>
  );
}
