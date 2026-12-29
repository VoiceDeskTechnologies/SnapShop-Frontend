import type { Metadata } from 'next';
import { RecoveryPage } from '../auth/recovery-page';
import { RecoveryRequestForm } from './recovery-request-form';

export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } };

export default async function ForgotPassword({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  const { expired } = await searchParams;
  return <RecoveryPage title="Reset your password">
    <p className="mt-2 text-sm text-gray-600">{expired
      ? 'This reset link could not be used. Request a new link and open it in this browser.'
      : 'Enter your account email to request a password reset link.'}</p>
    <RecoveryRequestForm/>
  </RecoveryPage>;
}
