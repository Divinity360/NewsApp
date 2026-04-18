import {HNItem, Story} from '../features/articles/types';
import {getDomain} from '../utils';

const BASE_URL = 'https://hacker-news.firebaseio.com/v0';

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export async function fetchTopStories(): Promise<Story[]> {
  const ids = await fetchJSON<number[]>(`${BASE_URL}/topstories.json`);
  const top20 = ids.slice(0, 20);
  const items = await Promise.all(
    top20.map(id => fetchJSON<HNItem>(`${BASE_URL}/item/${id}.json`)),
  );
  return items
    .filter(
      (item): item is HNItem =>
        item.type === 'story' && Boolean(item.url) && Boolean(item.title),
    )
    .map(item => ({...item, domain: getDomain(item.url)}));
}
