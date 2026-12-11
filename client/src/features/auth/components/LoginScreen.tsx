'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/ThemeSwitcher';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Wordmark } from '@/components/ui/Logo';
import { type LoginInput, useLogin } from '@/api';
import { type DemoAccount } from '@/config/demo';
import { env } from '@/config/env';
import { displayName } from '@/lib/displayName';
import { getErrorMessage } from '@/lib/getErrorMessage';
import { safeNext } from '../utils/safeNext';
import { DemoWorkspaces } from './DemoWorkspaces';
import { SampleExcerpt } from './SampleExcerpt';

export function LoginScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();
  const [form, setForm] = useState<LoginInput>({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const signIn = (input: LoginInput) => {
    setError(null);
    login.mutate(input, {
      onSuccess: ({ user, organization }) => {
        toast.success(`Welcome, ${displayName(user.name)}`, {
          description: `Signed in to ${organization.name}`,
        });
        router.replace(safeNext(searchParams.get('next')));
      },
      onError: (err) => setError(getErrorMessage(err)),
      onSettled: () => setPendingEmail(null),
    });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!form.email.trim() || !form.password) {
      setError('Enter your email and password.');

      return;
    }

    signIn(form);
  };

  const onPickDemo = (account: DemoAccount) => {
    if (!env.demoPassword) {
      setForm({ email: account.email, password: '' });

      return;
    }

    setPendingEmail(account.email);
    setForm({ email: account.email, password: env.demoPassword });
    signIn({ email: account.email, password: env.demoPassword });
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Wordmark />
        <ThemeToggle />
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 pb-12 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <section className="animate-rise">
          <p className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
            Private knowledge base — Healthcare · Legal
          </p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.02] tracking-tight sm:text-7xl">
            Answers with <em className="text-accent">receipts</em>.
            <sup className="ml-1 align-super font-mono text-lg text-accent">1</sup>
          </h1>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-soft">
            Ask your organization’s documents a question. Cited answers only from what’s in them,
            says so plainly when the answer isn’t there, and never shows your files to anyone
            outside your organization.
          </p>

          <div className="mt-10 hidden max-w-lg sm:block">
            <SampleExcerpt />
          </div>

          <p className="mt-6 max-w-lg border-t border-line pt-3 text-xs leading-relaxed text-muted">
            <span className="mr-1.5 font-mono text-accent">1</span>
            Every sentence links to the page it came from, and each link is checked against the
            passages actually retrieved before you see it.
          </p>
        </section>

        <section
          className="animate-rise rounded-lg border border-line bg-surface p-6 sm:p-8"
          style={{ animationDelay: '120ms' }}
        >
          <h2 className="font-serif text-3xl tracking-tight">Sign in</h2>
          <p className="mt-1 text-sm text-ink-soft">Use your work account.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@organization.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required
            />

            {error && (
              <p
                role="alert"
                className="animate-fade-in rounded-md border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              loading={login.isPending && !pendingEmail}
              disabled={login.isPending}
            >
              Continue
            </Button>
          </form>

          <div className="mt-8 mb-4 flex items-center gap-3">
            <p className="font-mono text-[10px] tracking-[0.14em] whitespace-nowrap text-muted uppercase">
              Or open a demo workspace
            </p>
            <span className="h-px flex-1 bg-line" />
          </div>

          <DemoWorkspaces
            pendingEmail={pendingEmail}
            disabled={login.isPending}
            onPick={onPickDemo}
          />
        </section>
      </main>
    </div>
  );
}
