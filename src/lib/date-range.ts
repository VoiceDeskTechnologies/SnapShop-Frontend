const PRESETS = [7, 30, 90, 365];

function validDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function resolveDateRange(query: { days?: string; from?: string; to?: string }) {
  if (validDate(query.from) && validDate(query.to) && query.from! <= query.to!) {
    const length = Math.floor((Date.parse(`${query.to}T00:00:00Z`) - Date.parse(`${query.from}T00:00:00Z`)) / 86_400_000) + 1;
    if (length <= 3650) return { days: length, from: query.from, to: query.to };
  }
  const requestedDays = Number(query.days);
  return { days: PRESETS.includes(requestedDays) ? requestedDays : 30, from: undefined, to: undefined };
}

export function dateRangeQuery(range: { days: number; from?: string; to?: string }) {
  const params = new URLSearchParams();
  if (range.from && range.to) { params.set('from', range.from); params.set('to', range.to); }
  else params.set('days', String(range.days));
  return params.toString();
}

export function dateRangeLabel(range: { days: number; from?: string; to?: string }) {
  return range.from && range.to ? `${range.from} to ${range.to}` : `the last ${range.days} days`;
}
