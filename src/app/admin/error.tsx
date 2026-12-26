'use client';

import { Button, Card } from '@/components/ui/ui';

export default function AdminError({ reset }: { reset: () => void }) {
  return <Card role="alert" className="mx-auto mt-8 max-w-lg">
    <h1 className="text-xl font-semibold">This admin page couldn’t load</h1>
    <p className="my-4 text-sm text-gray-600">Try again or choose another page from the admin menu.</p>
    <Button onClick={reset}>Try again</Button>
  </Card>;
}
