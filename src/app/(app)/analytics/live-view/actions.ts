'use server';

import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export type LiveViewData = {
  visitorsLast30Minutes: number; activeVisitors: number;
  visitorsByMinute: { minute: string; visitors: number }[];
  activePages: { path: string; visitors: number }[];
  events: { type: string; count: number }[];
  salesLast30Minutes: { orders: number; totalCents: number };
  refreshedAt: string;
};

export async function refreshLiveView() {
  const { store } = await getContext();
  return api<LiveViewData>(`/stores/${store.id}/analytics/live-view`);
}
