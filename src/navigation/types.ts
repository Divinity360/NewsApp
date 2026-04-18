import {Story} from '../features/articles/types';

export type ArticleStackParamList = {
  ArticleList: undefined;
  ArticleDetail: {story: Story};
};

export type RootTabParamList = {
  Feed: undefined;
  Bookmarks: undefined;
};
