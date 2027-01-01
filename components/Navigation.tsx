'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Cat, Home, Layers, LibraryBig, Settings } from 'lucide-react';
import ApiKeyModal from './ApiKeyModal';
import { useApiKey } from './ApiKeyProvider';
import ThemeToggle from './ThemeToggle';
import { cn } from '@/lib/cn';

const PRIMARY_LINKS = [
  { href: '/reading', label: 'Trải bài' },
  { href: '/cards', label: 'Thư viện' },
  { href: '/meo-vang', label: 'Mèo Vàng' },
];

const MOBILE_LINKS = [
  { href: '/', label: 'Trang chủ', icon: Home, exact: true },
  { href: '/reading', label: 'Trải bài', icon: Layers },
  { href: '/cards', label: 'Thư viện', icon: LibraryBig },
  { href: '/meo-vang', label: 'Mèo Vàng', icon: Cat },
];

const WORKSPACE_PATHS = ['/reading/reader-studio', '/reading/free'];

export default function Navigation() {
  const pathname = usePathname();
  const { apiKey, firebaseAiAvailable } = useApiKey();
  const aiReady = Boolean(apiKey) || firebaseAiAvailable;
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const isWorkspace = WORKSPACE_PATHS.some((p) => pathname?.startsWith(p));

  useEffect(() => {
    document.body.dataset.mobileNav = isWorkspace ? 'false' : 'true';
    return () => {
      delete document.body.dataset.mobileNav;
    };
  }, [isWorkspace]);

  if (isWorkspace) return null;

  const isActive = (href: string, exact = false) => {
    if (!pathname) return false;
    if (exact || href === '/') return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-line bg-[var(--glass)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
            aria-label="Tarot Mèo Vàng — về trang chủ"
          >
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/40 bg-surface-raised shadow-sm transition-colors group-hover:border-gold">
              <Image
                src="/meo-vang-logo.webp"
                alt=""
                width={36}
                height={36}
                className="h-full w-full object-cover"
                priority
              />
            </span>
            <span className="font-display text-lg font-bold leading-none tracking-tight text-ink transition-colors group-hover:text-gold">
              Tarot Mèo Vàng
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
            {PRIMARY_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative rounded-full px-4 py-2 text-sm font-medium transition-colors',
                    active ? 'text-gold' : 'text-ink-secondary hover:bg-gold-soft hover:text-ink',
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute inset-x-4 -bottom-[1px] h-[2px] rounded-full bg-gold"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label={apiKey ? 'Cài đặt — đã kết nối API key cá nhân' : firebaseAiAvailable ? 'Cài đặt — AI miễn phí đã sẵn sàng' : 'Cài đặt'}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface/70 px-3 text-sm font-medium text-ink-secondary transition-colors hover:border-gold hover:text-gold sm:px-4"
            >
              <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Cài đặt</span>
              {aiReady && (
                <span
                  className="h-2 w-2 rounded-full bg-success shadow-[0_0_0_3px_color-mix(in_srgb,var(--success)_25%,transparent)]"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Điều hướng di động"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[var(--glass)] backdrop-blur-md md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {MOBILE_LINKS.map((link) => {
            const active = isActive(link.href, link.exact);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-[60px] flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium transition-colors',
                  active ? 'text-gold' : 'text-ink-secondary hover:text-ink',
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2 : 1.6} aria-hidden="true" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <ApiKeyModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
}
