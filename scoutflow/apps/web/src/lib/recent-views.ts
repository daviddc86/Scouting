export type RecentViewType = 'player' | 'team' | 'match';

export interface RecentViewItem {
  id: string;
  type: RecentViewType;
  label: string;
  viewedAt: string;
}

const KEY = 'scoutflow.recentViews.v1';

export function loadRecentViews(limit = 20): RecentViewItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentViewItem[];
    return parsed
      .filter((item) => item?.id && item?.type && item?.viewedAt)
      .sort((a, b) => new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime())
      .slice(0, limit);
  } catch {
    return [];
  }
}

export function pushRecentView(item: Omit<RecentViewItem, 'viewedAt'>): void {
  const current = loadRecentViews(100);
  const next: RecentViewItem[] = [
    { ...item, viewedAt: new Date().toISOString() },
    ...current.filter((it) => !(it.id === item.id && it.type === item.type)),
  ].slice(0, 100);
  localStorage.setItem(KEY, JSON.stringify(next));
}
