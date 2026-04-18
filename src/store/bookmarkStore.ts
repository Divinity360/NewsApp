import {create} from 'zustand';
import {MMKV} from 'react-native-mmkv';
import {Story} from '../features/articles/types';

const storage = new MMKV({id: 'bookmarks'});
const STORAGE_KEY = 'bookmarked_stories';

function loadFromStorage(): Story[] {
  try {
    const raw = storage.getString(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Story[]) : [];
  } catch {
    return [];
  }
}

function saveToStorage(stories: Story[]): void {
  storage.set(STORAGE_KEY, JSON.stringify(stories));
}

interface BookmarkState {
  bookmarks: Story[];
  isBookmarked: (id: number) => boolean;
  toggle: (story: Story) => void;
  remove: (id: number) => void;
}

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  bookmarks: loadFromStorage(),

  isBookmarked: (id: number) =>
    get().bookmarks.some(s => s.id === id),

  toggle: (story: Story) => {
    const {bookmarks, isBookmarked} = get();
    const next = isBookmarked(story.id)
      ? bookmarks.filter(s => s.id !== story.id)
      : [story, ...bookmarks];
    saveToStorage(next);
    set({bookmarks: next});
  },

  remove: (id: number) => {
    const next = get().bookmarks.filter(s => s.id !== id);
    saveToStorage(next);
    set({bookmarks: next});
  },
}));
