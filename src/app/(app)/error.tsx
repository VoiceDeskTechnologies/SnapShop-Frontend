'use client';

import { useEffect } from 'react';
import { Button, ErrorState } from '@/components/ui/ui';
import { reportClientError } from '@/lib/observability-client';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { reportClientError(error); }, [error]);
  return (
    <div className="space-y-4">
      <ErrorState message="Something went wrong loading this page. Check that the KwikPages API is running, then try again." />
      <Button variant="secondary" onClick={reset}>Try again</Button>
    </div>
  );
}
