import React, {useCallback, useEffect} from 'react';
import {
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {ArticleStackParamList} from '../../../navigation/types';
import {useBookmarkStore} from '../../../store/bookmarkStore';
import {getRelativeTime} from '../../../utils';

type Props = NativeStackScreenProps<ArticleStackParamList, 'ArticleDetail'>;

export default function ArticleDetailScreen({
  route,
  navigation,
}: Props): React.JSX.Element {
  const {story} = route.params;
  const {isBookmarked, toggle} = useBookmarkStore();
  const bookmarked = isBookmarked(story.id);

  const handleShare = useCallback(async () => {
    try {
      await Share.share({title: story.title, url: story.url, message: story.url});
    } catch {
      // user dismissed
    }
  }, [story]);

  const handleBookmark = useCallback(() => {
    toggle(story);
  }, [toggle, story]);

  const handleOpenUrl = useCallback(async () => {
    const supported = await Linking.canOpenURL(story.url);
    if (supported) await Linking.openURL(story.url);
  }, [story.url]);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleShare} style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleBookmark} style={styles.headerBtn}>
            <Text style={[styles.headerBtnText, bookmarked && styles.bookmarked]}>
              {bookmarked ? 'Saved' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, handleShare, handleBookmark, bookmarked]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{story.title}</Text>
      <View style={styles.meta}>
        <Text style={styles.metaText}>by {story.by}</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.metaText}>{story.score} points</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.metaText}>{getRelativeTime(story.time)}</Text>
      </View>
      <TouchableOpacity onPress={handleOpenUrl} activeOpacity={0.7}>
        <Text style={styles.url} numberOfLines={2}>
          {story.url}
        </Text>
      </TouchableOpacity>
      <Text style={styles.domain}>{story.domain}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  content: {padding: 20},
  title: {fontSize: 20, fontWeight: '700', color: '#212121', lineHeight: 28},
  meta: {flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 12},
  metaText: {fontSize: 13, color: '#757575'},
  dot: {fontSize: 13, color: '#bdbdbd', marginHorizontal: 4},
  url: {
    marginTop: 20,
    fontSize: 13,
    color: '#1565c0',
    textDecorationLine: 'underline',
    lineHeight: 18,
  },
  domain: {marginTop: 8, fontSize: 12, color: '#9e9e9e'},
  headerButtons: {flexDirection: 'row', gap: 12},
  headerBtn: {paddingHorizontal: 4},
  headerBtnText: {fontSize: 15, color: '#ff6600', fontWeight: '600'},
  bookmarked: {color: '#2e7d32'},
});
