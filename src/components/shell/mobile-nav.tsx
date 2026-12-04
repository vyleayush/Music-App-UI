'use client';

import { Home, Library, Mic2, Search, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const MOBILE_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/library', label: 'Library', icon: Library },
  { href: '/lyrics', label: 'Lyrics', icon: Mic2 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="liquid-chrome rounded-[22px] px-2 py-1.5 flex items-center justify-around">
        {MOBILE_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`pressable flex min-w-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'bg-black/[0.08] text-[var(--ms-accent-text)] dark:bg-white/[0.12]'
                  : 'text-[var(--ms-text-secondary)]'
              }`}
            >
              <Icon className="size-[18px]" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
