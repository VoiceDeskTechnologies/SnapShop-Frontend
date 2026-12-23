'use client';

import { useActionState, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { BadgeCheck, Check, ChevronDown, CircleHelp, Copy, KeyRound, MailPlus, Plus, Shield, ShieldCheck, UserRound, Users, X } from 'lucide-react';
import { createRole, inviteStaff, revokeInvitation, type FormState } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Badge, Card, PageHeader } from '@/components/ui/ui';

type Role = { id: string; name: string; permissions: string[] };
type Member = { id: string; email: string; role: string };
type Invitation = { id: string; email: string; expires_at: string; accepted_at: string | null; revoked_at: string | null };

const emptyState: FormState = {};
const groups: Record<string, { title: string; description: string }> = {
  products: { title: 'Products', description: 'Products and inventory' }, orders: { title: 'Orders', description: 'Orders and fulfillment' }, customers: { title: 'Customers', description: 'Customer records' }, analytics: { title: 'Analytics', description: 'Sales reports' }, settings: { title: 'Settings', description: 'Store configuration' }, staff: { title: 'Users', description: 'Team and roles' }, domains: { title: 'Domains', description: 'Store domains' }, themes: { title: 'Online store', description: 'Themes and editor' }, marketing: { title: 'Marketing', description: 'Campaigns and discounts' }, apps: { title: 'Apps', description: 'Installed apps' }, audit: { title: 'Activity log', description: 'Store activity' }, billing: { title: 'Billing', description: 'Plans and subscription' }, store: { title: 'Store', description: 'Store ownership' },
};
const labels: Record<string, string> = { read: 'View', write: 'Manage', manage: 'Manage' };
function permissionTitle(permission: string) {
  const [area, action] = permission.split(':');
  return `${groups[area ?? '']?.title ?? (area ?? 'Store').replaceAll('_', ' ')} · ${labels[action ?? ''] ?? (action ?? 'Access').replaceAll('_', ' ')}`;
}
function invitationStatus(invitation: Invitation) {
  if (invitation.accepted_at) return 'Accepted';
  if (invitation.revoked_at) return 'Revoked';
  if (new Date(invitation.expires_at).getTime() < Date.now()) return 'Expired';
  return 'Pending';
}

function Dialog({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
      <header className="flex items-start justify-between border-b border-gray-200 px-5 py-4"><div><h2 className="text-lg font-semibold text-gray-900">{title}</h2><p className="mt-1 text-sm text-gray-500">{description}</p></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X size={18}/></button></header>
      <div className="overflow-y-auto p-5">{children}</div>
    </section>
  </div>;
}

function InviteDialog({ roles, onClose }: { roles: Role[]; onClose: () => void }) {
  const [state, action, pending] = useActionState(inviteStaff, emptyState);
  const router = useRouter();
  const inviteUrl = state.success?.match(/https?:\/\/\S+/)?.[0];
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (state.success) router.refresh(); }, [state.success, router]);
  async function copyInvite() { if (!inviteUrl) return; try { await navigator.clipboard.writeText(inviteUrl); setCopied(true); } catch { setCopied(false); } }
  return <Dialog title={inviteUrl ? 'Invitation created' : 'Invite a team member'} description={inviteUrl ? 'Copy this secure link and share it with the invited person.' : 'Choose a role to control which parts of your store they can access.'} onClose={onClose}>
    {inviteUrl ? <div className="space-y-4"><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><div className="flex items-center gap-2 text-sm font-semibold text-emerald-900"><BadgeCheck size={17}/> Invitation link ready</div><p className="mt-2 break-all rounded-lg border border-emerald-100 bg-white px-3 py-2.5 text-xs text-gray-700">{inviteUrl}</p><p className="mt-2 text-xs leading-5 text-emerald-800">This link expires in seven days. The recipient must sign in with the invited verified email address.</p></div><div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">Done</button><button type="button" onClick={() => void copyInvite()} className="inline-flex items-center gap-2 rounded-lg bg-[#FFA07A] px-4 py-2.5 text-sm font-semibold text-[#402217]"><Copy size={15}/>{copied ? 'Copied' : 'Copy invite link'}</button></div></div> : <form action={action} className="space-y-4">
      {state.error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <label className="block text-sm font-medium text-gray-800">Email address<input type="email" name="email" required placeholder="teammate@example.com" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20"/></label>
      <label className="block text-sm font-medium text-gray-800">Role<select name="roleId" required className="mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A]">{roles.filter((role) => role.name !== 'Owner').map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
      <p className="rounded-lg bg-gray-50 px-3 py-2.5 text-xs leading-5 text-gray-600">They’ll get access after accepting the invitation with a verified matching email.</p>
      <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">Cancel</button><button type="submit" disabled={pending || roles.filter((role) => role.name !== 'Owner').length === 0} className="inline-flex items-center gap-2 rounded-lg bg-[#FFA07A] px-4 py-2.5 text-sm font-semibold text-[#402217] disabled:opacity-50"><MailPlus size={15}/>{pending ? 'Creating…' : 'Create invitation'}</button></div>
    </form>}
  </Dialog>;
}

function CreateRoleDialog({ permissions, onClose }: { permissions: string[]; onClose: () => void }) {
  const [state, action, pending] = useActionState(createRole, emptyState);
  const byGroup = useMemo(() => permissions.reduce<Record<string, string[]>>((acc, permission) => { const group = permission.split(':')[0] ?? 'store'; (acc[group] ??= []).push(permission); return acc; }, {}), [permissions]);
  return <Dialog title="Create a role" description="Give this role only the access its job requires." onClose={onClose}>
    <form action={action} className="space-y-4">
      {state.error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{state.success}</p>}
      <label className="block text-sm font-medium text-gray-800">Role name<input name="name" required maxLength={80} placeholder="e.g. Fulfillment manager" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A]"/></label>
      <fieldset><legend className="mb-2 text-sm font-semibold text-gray-900">Permissions</legend><p className="mb-3 text-xs text-gray-500">You can grant only permissions already assigned to your own account.</p><div className="max-h-[45vh] space-y-3 overflow-y-auto pr-1">{Object.entries(byGroup).map(([group, perms]) => <section key={group} className="rounded-xl border border-gray-200"><div className="border-b border-gray-100 bg-gray-50 px-3 py-2"><h3 className="text-xs font-semibold text-gray-700">{groups[group]?.title ?? group}</h3></div><div className="grid gap-1 p-2 sm:grid-cols-2">{perms.map((permission) => <label key={permission} className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-xs text-gray-700 hover:bg-gray-50"><input type="checkbox" name="permissions" value={permission} className="size-4 accent-[#ec8b6c]"/>{permissionTitle(permission)}</label>)}</div></section>)}</div></fieldset>
      <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700">Cancel</button><button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-[#FFA07A] px-4 py-2.5 text-sm font-semibold text-[#402217] disabled:opacity-50"><Plus size={15}/>{pending ? 'Creating…' : 'Create role'}</button></div>
    </form>
  </Dialog>;
}

export function UsersWorkspace({ storeName, roles, members, invitations, permissions, canWrite }: { storeName: string; roles: Role[]; members: Member[]; invitations: Invitation[]; permissions: string[]; canWrite: boolean }) {
  const [dialog, setDialog] = useState<'invite' | 'role' | null>(null);
  const [invitationFilter, setInvitationFilter] = useState('All');
  const systemRoles = roles.filter((role) => ['Owner', 'Admin', 'Staff'].includes(role.name));
  const pendingCount = invitations.filter((invitation) => invitationStatus(invitation) === 'Pending').length;
  const filteredInvitations = invitations.filter((invitation) => invitationFilter === 'All' || invitationStatus(invitation) === invitationFilter);

  return <div className="mx-auto max-w-7xl space-y-5 pb-10">
    <PageHeader title="Users & permissions" description={`Manage who can access ${storeName} and what they can do.`} actions={canWrite ? <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setDialog('role')} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"><Shield size={15}/> Create role</button><button type="button" onClick={() => setDialog('invite')} className="inline-flex items-center gap-2 rounded-lg bg-[#FFA07A] px-3.5 py-2 text-sm font-semibold text-[#402217] hover:bg-[#ff9064]"><MailPlus size={15}/> Invite user</button></div> : undefined}/>

    <div className="grid gap-4 sm:grid-cols-3"><Card className="!p-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#fff0e9] text-[#bd593a]"><Users size={18}/></span><div><p className="text-xs text-gray-500">Team members</p><p className="mt-0.5 text-xl font-semibold">{members.length}</p></div></div></Card><Card className="!p-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-700"><MailPlus size={18}/></span><div><p className="text-xs text-gray-500">Pending invitations</p><p className="mt-0.5 text-xl font-semibold">{pendingCount}</p></div></div></Card><Card className="!p-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-gray-100 text-gray-700"><KeyRound size={18}/></span><div><p className="text-xs text-gray-500">Available roles</p><p className="mt-0.5 text-xl font-semibold">{roles.length}</p></div></div></Card></div>

    <Card className="!p-0 overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4"><div><h2 className="font-semibold text-gray-900">Store users</h2><p className="mt-1 text-sm text-gray-500">People who can access this store’s admin.</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">{members.length} active</span></div>
      {members.length ? <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-gray-50 text-xs text-gray-500"><tr><th className="px-5 py-3 font-medium">User</th><th className="px-5 py-3 font-medium">Role</th><th className="px-5 py-3 font-medium">Access</th><th className="px-5 py-3 font-medium">Permissions</th></tr></thead><tbody className="divide-y divide-gray-100">{members.map((member) => { const role = roles.find((item) => item.name === member.role); return <tr key={member.id} className="hover:bg-[#fffdfa]"><td className="px-5 py-3.5"><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-600"><UserRound size={16}/></span><div className="min-w-0"><p className="truncate font-medium text-gray-900">{member.email}</p><p className="mt-0.5 text-xs text-gray-500">Store user</p></div></div></td><td className="px-5 py-3.5"><Badge value={member.role}/></td><td className="px-5 py-3.5"><span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"><Check size={14}/>Active</span></td><td className="px-5 py-3.5 text-xs text-gray-500">{role?.permissions.length ?? 0} permissions</td></tr>; })}</tbody></table></div> : <div className="px-6 py-12 text-center"><span className="mx-auto grid size-11 place-items-center rounded-xl bg-gray-100 text-gray-500"><Users size={20}/></span><h3 className="mt-3 text-sm font-semibold text-gray-900">No team members yet</h3><p className="mt-1 text-sm text-gray-500">Invite someone to help manage this store.</p>{canWrite && <button type="button" onClick={() => setDialog('invite')} className="mt-4 rounded-lg bg-[#FFA07A] px-4 py-2 text-sm font-semibold text-[#402217]">Invite user</button>}</div>}</Card>

    <Card className="!p-0 overflow-hidden"><div className="border-b border-gray-100 px-5 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-gray-900">Invitations</h2><p className="mt-1 text-sm text-gray-500">Review invitations and revoke links that should no longer work.</p></div><div className="flex gap-1 overflow-x-auto rounded-lg bg-gray-100 p-1">{['All','Pending','Accepted','Expired','Revoked'].map((filter) => <button key={filter} type="button" onClick={() => setInvitationFilter(filter)} className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium ${invitationFilter === filter ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>{filter}</button>)}</div></div></div>
      {filteredInvitations.length ? <div className="divide-y divide-gray-100">{filteredInvitations.map((invitation) => { const status = invitationStatus(invitation); return <div key={invitation.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-500"><MailPlus size={16}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-gray-900">{invitation.email}</p><p className="mt-0.5 text-xs text-gray-500">{status === 'Pending' ? `Expires ${new Date(invitation.expires_at).toLocaleDateString()}` : status === 'Accepted' ? `Accepted ${new Date(invitation.accepted_at!).toLocaleDateString()}` : `Invitation ${status.toLowerCase()}`}</p></div><Badge value={status.toLowerCase()}/>{canWrite && status === 'Pending' && <ActionForm action={revokeInvitation} submitLabel="Revoke"><input type="hidden" name="invitationId" value={invitation.id}/></ActionForm>}</div>; })}</div> : <div className="px-5 py-10 text-center text-sm text-gray-500">{invitations.length ? `No ${invitationFilter.toLowerCase()} invitations.` : 'Invitations you create will appear here.'}</div>}</Card>

    <div><div className="mb-3 flex items-end justify-between gap-3"><div><h2 className="text-lg font-semibold text-gray-900">Roles</h2><p className="mt-1 text-sm text-gray-500">Each role is a saved set of store permissions.</p></div><span className="text-xs text-gray-500">{systemRoles.length} standard · {roles.length-systemRoles.length} custom</span></div>
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{roles.map((role) => { const isSystem = systemRoles.some((item) => item.id === role.id); const permissionGroups = [...new Set(role.permissions.map((permission) => permission.split(':')[0] ?? 'store'))]; return <Card key={role.id} className="!p-4"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className={`grid size-10 place-items-center rounded-xl ${role.name === 'Owner' ? 'bg-[#fff0e9] text-[#bd593a]' : 'bg-gray-100 text-gray-600'}`}>{role.name === 'Owner' ? <ShieldCheck size={18}/> : <Shield size={18}/>}</span><div><h3 className="text-sm font-semibold text-gray-900">{role.name}</h3><p className="mt-0.5 text-xs text-gray-500">{isSystem ? 'Standard role' : 'Custom role'}</p></div></div>{isSystem && <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-600">System</span>}</div><div className="mt-4 flex flex-wrap gap-1.5">{permissionGroups.length ? permissionGroups.map((group) => <span key={group} className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-600">{groups[group]?.title ?? group}</span>) : <span className="text-xs text-gray-400">No permissions</span>}</div><div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500"><span>{role.permissions.length} permissions</span><button type="button" onClick={(event) => { const details = event.currentTarget.closest('section')?.querySelector('details'); details?.open ? details.removeAttribute('open') : details?.setAttribute('open',''); }} className="inline-flex items-center gap-1 font-medium text-gray-700 hover:text-gray-950">View access <ChevronDown size={13}/></button></div><details className="mt-3 hidden open:block"><summary className="sr-only">Role permissions</summary><ul className="space-y-1.5 border-t border-gray-100 pt-3">{role.permissions.map((permission) => <li key={permission} className="flex items-center gap-2 text-xs text-gray-600"><Check size={13} className="text-emerald-600"/>{permissionTitle(permission)}</li>)}</ul></details></Card>; })}</div>
    </div>

    <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5"><CircleHelp size={17} className="mt-0.5 shrink-0 text-gray-500"/><p className="text-xs leading-5 text-gray-600">Users inherit permissions from their assigned role. You can only grant permissions available to your own account. Owners cannot be invited as a role.</p></div>
    {dialog === 'invite' && <InviteDialog roles={roles} onClose={() => setDialog(null)}/ >}
    {dialog === 'role' && <CreateRoleDialog permissions={permissions} onClose={() => setDialog(null)}/ >}
  </div>;
}
