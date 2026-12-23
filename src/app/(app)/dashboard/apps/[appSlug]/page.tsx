import { redirect } from 'next/navigation';
export default async function DashboardAppDetailsAlias({params}:{params:Promise<{appSlug:string}>}){const {appSlug}=await params;redirect(`/apps/${encodeURIComponent(appSlug)}`);}
