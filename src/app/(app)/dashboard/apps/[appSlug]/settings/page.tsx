import { redirect } from 'next/navigation';
export default async function DashboardAppSettingsAlias({params}:{params:Promise<{appSlug:string}>}){const {appSlug}=await params;redirect(`/apps/${encodeURIComponent(appSlug)}/settings`);}
