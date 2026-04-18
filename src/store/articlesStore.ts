import {create} from 'zustand';
import {Story, SortKey} from '../features/articles/types';
import {fetchTopStories} from '../services/api';

interface ArticlesState {
  stories: Story[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  sortKey: SortKey;
  searchQuery: string;
  setSortKey: (key: SortKey) => void;
  setSearchQuery: (q: string) => void;
  load: () => Promise<void>;
  refresh: () => Promise<void>;
}

function sortStories(stories: Story[], key: SortKey): Story[] {
  return [...stories].sort((a, b) =>
    key === 'score' ? b.score - a.score : b.time - a.time,
  );
}

export const useArticlesStore = create<ArticlesState>((set, get) => ({
  stories: [],
  loading: false,
  refreshing: false,
  error: null,
  sortKey: 'score',
  searchQuery: '',

  setSortKey: (key: SortKey) =>
    set(s => ({sortKey: key, stories: sortStories(s.stories, key)})),

  setSearchQuery: (q: string) => set({searchQuery: q}),

  load: async () => {
    set({loading: true, error: null});
    try {
      const raw = await fetchTopStories();
      set({stories: sortStories(raw, get().sortKey), loading: false});
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : 'Unknown error',
      });
    }
  },

  refresh: async () => {
    set({refreshing: true, error: null});
    try {
      const raw = await fetchTopStories();
      set({stories: sortStories(raw, get().sortKey), refreshing: false});
    } catch (e) {
      set({
        refreshing: false,
        error: e instanceof Error ? e.message : 'Unknown error',
      });
    }
  },
}));
