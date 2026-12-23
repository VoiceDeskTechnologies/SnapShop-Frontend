import { redirect } from 'next/navigation';
export default async function DashboardAppCategoriesAlias({searchParams}:{searchParams:Promise<{category?:string}>}){const query=await searchParams;redirect(query.category?`/apps/categories?category=${encodeURIComponent(query.category)}`:'/apps/categories');}
