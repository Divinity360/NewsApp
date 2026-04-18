import React, {useCallback} from 'react';
import {
  Alert,
  FlatList,
  ListRenderItemInfo,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useBookmarkStore} from '../../../store/bookmarkStore';
import {Story} from '../../articles/types';
import {getRelativeTime} from '../../../utils';

export default function BookmarksScreen(): React.JSX.Element {
  const {bookmarks, remove} = useBookmarkStore();

  const handleRemove = useCallback(
    (id: number, title: string) => {
      Alert.alert('Remove bookmark', `Remove "${title}"?`, [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Remove', style: 'destructive', onPress: () => remove(id)},
      ]);
    },
    [remove],
  );

  const keyExtractor = useCallback((item: Story) => String(item.id), []);

  const renderItem = useCallback(
    ({item}: ListRenderItemInfo<Story>) => (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.meta}>
            {item.domain} · {item.score} pts · {getRelativeTime(item.time)}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => handleRemove(item.id, item.title)}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Text style={styles.removeTxt}>✕</Text>
        </TouchableOpacity>
      </View>
    ),
    [handleRemove],
  );

  return (
    <FlatList
      data={bookmarks}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      contentContainerStyle={bookmarks.length === 0 ? styles.emptyContainer : undefined}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No bookmarks yet.</Text>
          <Text style={styles.emptyHint}>Tap Save on a story to bookmark it.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  cardContent: {flex: 1, marginRight: 8},
  title: {fontSize: 14, fontWeight: '600', color: '#212121', lineHeight: 20},
  meta: {fontSize: 12, color: '#757575', marginTop: 4},
  removeBtn: {padding: 4},
  removeTxt: {fontSize: 16, color: '#e53935'},
  emptyContainer: {flex: 1},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
  emptyText: {fontSize: 17, fontWeight: '700', color: '#424242'},
  emptyHint: {fontSize: 14, color: '#757575', marginTop: 8, textAlign: 'center'},
});
