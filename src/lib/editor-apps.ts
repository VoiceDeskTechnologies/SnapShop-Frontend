export interface EditorInstalledApp {
  slug: string;
  name: string;
  short_description: string;
  icon_key: string;
  status: string;
}

export function editorAppsHref(slug?: string, justInstalled = false) {
  const query = new URLSearchParams({ panel: 'apps' });
  if (slug) query.set('app', slug);
  if (justInstalled) query.set('installed', '1');
  return '/online-store/editor?' + query.toString();
}
