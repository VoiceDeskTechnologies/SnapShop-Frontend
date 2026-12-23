import { acceptInvitation } from '@/app/actions';
import { ActionForm } from '@/components/action-form';

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <main className="mx-auto max-w-lg p-8">
    <h1 className="mb-3 text-2xl font-semibold">Join a store</h1>
    <p className="mb-5 text-sm text-gray-600">Accept this invitation while signed in with the verified email address it was sent to.</p>
    <ActionForm action={acceptInvitation} submitLabel="Accept invitation"><input type="hidden" name="token" value={token} /></ActionForm>
  </main>;
}
