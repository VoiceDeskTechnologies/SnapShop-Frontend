'use client';

import Link, { useLinkStatus } from 'next/link';
import type { ComponentProps } from 'react';

function LinkProgress() {
  const { pending } = useLinkStatus();
  return pending ? <span role="status" className="sr-only" data-navigation-pending>Loading…</span> : null;
}

export function NavigationLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<LinkProgress /></Link>;
}
