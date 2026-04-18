export interface HNItem {
  id: number;
  title: string;
  url: string;
  by: string;
  score: number;
  time: number;
  type: string;
}

export interface Story extends HNItem {
  domain: string;
}

export type SortKey = 'score' | 'time';
