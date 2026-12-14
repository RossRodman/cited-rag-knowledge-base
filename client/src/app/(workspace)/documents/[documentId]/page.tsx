import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DocumentDetailPage } from '@/features/documents/components/DocumentDetailPage';

export const metadata: Metadata = { title: 'Document' };

export default async function Page({ params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = await params;

  return (
    <Suspense>
      <DocumentDetailPage documentId={documentId} />
    </Suspense>
  );
}
