import React, {useCallback, useEffect, useMemo, useRef} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {ArticleStackParamList} from '../../../navigation/types';
import {useArticlesStore} from '../../../store/articlesStore';
import {Story} from '../types';
import ArticleCard from '../components/ArticleCard';
import SortToggle from '../components/SortToggle';
import SearchBar from '../components/SearchBar';
import SkeletonCard from '../../../shared/components/SkeletonCard';
import OfflineBanner from '../../../shared/components/OfflineBanner';

type Props = NativeStackScreenProps<ArticleStackParamList, 'ArticleList'>;

const ITEM_HEIGHT = 88;

export default function ArticleListScreen({navigation}: Props): React.JSX.Element {
  const {stories, loading, refreshing, error, sortKey, searchQuery, load, refresh, setSortKey, setSearchQuery} =
    useArticlesStore();
  const flatListRef = useRef<FlatList<Story>>(null);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return stories;
    const q = searchQuery.toLowerCase();
    return stories.filter(
      s =>
        s.title.toLowerCase().includes(q) ||
        s.domain.toLowerCase().includes(q),
    );
  }, [stories, searchQuery]);

  const keyExtractor = useCallback((item: Story) => String(item.id), []);

  const getItemLayout = useCallback(
    (_: ArrayLike<Story> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    [],
  );

  const handlePress = useCallback(
    (story: Story) => {
      navigation.navigate('ArticleDetail', {story});
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({item}: ListRenderItemInfo<Story>) => (
      <ArticleCard story={item} onPress={handlePress} />
    ),
    [handlePress],
  );

  if (loading) {
    return (
      <View style={styles.flex}>
        <OfflineBanner />
        {Array.from({length: 8}).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </View>
    );
  }

  if (error && stories.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Failed to load stories</Text>
        <Text style={styles.errorMsg}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <OfflineBanner />
      <SearchBar onSearch={setSearchQuery} />
      <SortToggle current={sortKey} onChange={setSortKey} />
      <FlatList
        ref={flatListRef}
        data={filtered}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyText}>
              {searchQuery ? 'No results for your search.' : 'No stories found.'}
            </Text>
          </View>
        }
        contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: '#fff'},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
  emptyContainer: {flex: 1},
  emptyText: {fontSize: 15, color: '#757575', textAlign: 'center'},
  errorTitle: {fontSize: 17, fontWeight: '700', color: '#212121', marginBottom: 8},
  errorMsg: {fontSize: 14, color: '#757575', textAlign: 'center'},
});
