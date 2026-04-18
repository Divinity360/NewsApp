import React, {memo} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Story} from '../types';
import {getRelativeTime} from '../../../utils';

interface Props {
  story: Story;
  onPress: (story: Story) => void;
}

function ArticleCard({story, onPress}: Props): React.JSX.Element {
  const hasDomain = story.domain && story.domain.length > 0;
  const faviconUrl = hasDomain
    ? `https://www.google.com/s2/favicons?domain=${story.domain}&sz=64`
    : undefined;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(story)}
      activeOpacity={0.7}>
      <Image
        source={hasDomain ? {uri: faviconUrl} : undefined}
        style={styles.favicon}
        defaultSource={require('../../../../assets/placeholder.png')}
      />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={3}>
          {story.title}
        </Text>
        <Text style={styles.meta}>
          {story.domain} · {story.score} pts · {getRelativeTime(story.time)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default memo(ArticleCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  favicon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#f5f5f5',
  },
  content: {flex: 1},
  title: {fontSize: 15, fontWeight: '600', color: '#212121', lineHeight: 21},
  meta: {fontSize: 12, color: '#757575', marginTop: 4},
});
