import { ErrorState, describeApiError } from '@/components/ui/ui';
import { UsersWorkspace } from '@/components/settings/users-workspace';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Users & permissions' };

interface StaffData {
  roles: { id: string; name: string; permissions: string[] }[];
  members: { id: string; email: string; role: string }[];
  invitations: { id: string; email: string; expires_at: string; accepted_at: string | null; revoked_at: string | null }[];
}

export default async function UsersPage() {
  const { store } = await getContext();
  const [staff, storeInfo] = await Promise.all([
    api<StaffData>(`/stores/${store.id}/staff`),
    api<{ permissions: string[] }>(`/stores/${store.id}`),
  ]);
  if (!staff.ok) return <ErrorState message={describeApiError(staff.status, staff.error)}/>;
  if (!storeInfo.ok) return <ErrorState message={describeApiError(storeInfo.status, storeInfo.error)}/>;
  const permissions = storeInfo.data.permissions;
  return <UsersWorkspace storeName={store.name} roles={staff.data.roles} members={staff.data.members} invitations={staff.data.invitations} permissions={permissions} canWrite={permissions.includes('staff:write')}/>;
}
