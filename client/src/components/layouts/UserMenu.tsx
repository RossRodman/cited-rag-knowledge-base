'use client';

import { ChevronDown, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ThemeToggle } from '@/components/ThemeSwitcher';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { type Session, useLogout } from '@/api';
import { Links } from '@/config/paths';
import { cn } from '@/lib/cn';

export function UserMenu({ session }: { session: Session }) {
  const { user, organization } = session;
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const logout = useLogout();
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          'flex items-center gap-2.5 rounded-full border border-transparent py-1 pr-2.5 pl-1 transition-colors outline-none hover:border-line focus-visible:ring-2 focus-visible:ring-accent',
          open && 'border-line bg-surface',
        )}
      >
        <Avatar name={user.name} className="size-8 rounded-full text-[13px]" />
        <span className="hidden text-sm font-medium md:block">{user.name}</span>
        <ChevronDown
          className={cn('size-3.5 text-muted transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 origin-top-right animate-pop rounded-lg border border-line bg-surface shadow-[0_18px_50px_-18px_rgb(0_0_0/0.35)]"
        >
          <div className="border-b border-line p-4">
            <p className="font-serif text-lg leading-tight">{user.name}</p>
            <p className="mt-0.5 truncate font-mono text-xs text-muted">{user.email}</p>
            <div className="mt-3 flex items-center gap-2">
              <Badge tone={user.role === 'admin' ? 'accent' : 'neutral'}>{user.role}</Badge>
              <span className="truncate text-xs text-ink-soft">{organization.name}</span>
            </div>
          </div>
          <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:hidden">
            <span className="text-sm text-ink-soft">Appearance</span>
            <ThemeToggle />
          </div>
          <div className="p-1.5">
            <button
              role="menuitem"
              onClick={() => {
                setOpen(false);
                setConfirmLogout(true);
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out?"
        description={`You’ll need to sign in again to read ${organization.name}’s documents.`}
        confirmLabel="Sign out"
        loading={logout.isPending}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() =>
          logout.mutate(undefined, {
            onSuccess: () => router.replace(Links.login),
            onSettled: () => setConfirmLogout(false),
          })
        }
      />
    </div>
  );
}
