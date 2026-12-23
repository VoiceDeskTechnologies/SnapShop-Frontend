import { redirect } from 'next/navigation';

export default async function SupportTicketRoute({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  redirect(`/admin/support?ticket=${encodeURIComponent(ticketId)}`);
}
