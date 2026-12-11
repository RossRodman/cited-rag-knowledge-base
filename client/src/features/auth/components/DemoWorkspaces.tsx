import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { type DemoAccount, DEMO_WORKSPACES } from '@/config/demo';
import { cn } from '@/lib/cn';

interface DemoWorkspacesProps {
  pendingEmail: string | null;
  disabled: boolean;
  onPick: (account: DemoAccount) => void;
}

export function DemoWorkspaces({ pendingEmail, disabled, onPick }: DemoWorkspacesProps) {
  return (
    <div className="space-y-5">
      {DEMO_WORKSPACES.map((workspace) => (
        <div key={workspace.name}>
          <div className="flex items-baseline justify-between gap-3 pb-1.5">
            <p className="text-sm font-medium">{workspace.name}</p>
            <p className="font-mono text-[10px] tracking-[0.1em] text-muted uppercase">
              {workspace.industry}
            </p>
          </div>

          <ul className="divide-y divide-line border-y border-line">
            {workspace.accounts.map((account) => {
              const pending = pendingEmail === account.email;

              return (
                <li key={account.email}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onPick(account)}
                    className={cn(
                      'group flex w-full items-center gap-3 px-1 py-2.5 text-left transition-colors',
                      'hover:bg-sunken disabled:cursor-not-allowed',
                      disabled && !pending && 'opacity-50',
                    )}
                  >
                    <Avatar name={account.name} className="size-8 text-[13px]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">{account.name}</span>
                      <span className="block truncate font-mono text-[11px] text-muted">
                        {account.role} · {account.email}
                      </span>
                    </span>
                    {pending ? (
                      <LoaderCircle className="size-4 animate-spin text-accent" />
                    ) : (
                      <ArrowUpRight className="size-4 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
