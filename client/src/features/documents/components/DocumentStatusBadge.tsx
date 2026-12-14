import { AlertTriangle, Check } from 'lucide-react';
import type { DocumentStatus } from '@/api';
import { Badge } from '@/components/ui/Badge';

const PULSE = <span className="size-1.5 animate-ink rounded-full bg-current" />;

export function DocumentStatusBadge({
  status,
  error,
}: {
  status: DocumentStatus;
  error?: string | null;
}) {
  switch (status) {
    case 'queued':
      return <Badge>{PULSE}Queued</Badge>;
    case 'processing':
      return <Badge tone="accent">{PULSE}Indexing</Badge>;
    case 'ready':
      return (
        <Badge tone="verified">
          <Check className="size-3" strokeWidth={3} />
          Indexed
        </Badge>
      );
    case 'failed':
      return (
        <span title={error ?? undefined}>
          <Badge tone="danger">
            <AlertTriangle className="size-3" />
            Failed
          </Badge>
        </span>
      );
  }
}
