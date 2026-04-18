import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';

export default function SkeletonCard(): React.JSX.Element {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {toValue: 1, duration: 700, useNativeDriver: true}),
        Animated.timing(opacity, {toValue: 0.3, duration: 700, useNativeDriver: true}),
      ]),
    ).start();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, {opacity}]}>
      <View style={styles.favicon} />
      <View style={styles.content}>
        <View style={[styles.line, {width: '90%'}]} />
        <View style={[styles.line, {width: '60%', marginTop: 6}]} />
        <View style={[styles.line, {width: '40%', marginTop: 6}]} />
      </View>
    </Animated.View>
  );
}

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
    backgroundColor: '#e0e0e0',
    marginRight: 12,
  },
  content: {flex: 1},
  line: {height: 12, borderRadius: 6, backgroundColor: '#e0e0e0'},
});
