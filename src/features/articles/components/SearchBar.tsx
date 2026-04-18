import React, {memo, useCallback, useRef} from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import {debounce} from '../../../utils';

interface Props {
  onSearch: (q: string) => void;
}

function SearchBar({onSearch}: Props): React.JSX.Element {
  const debouncedSearch = useRef(debounce(onSearch, 300)).current;

  const handleChange = useCallback(
    (text: string) => {
      debouncedSearch(text);
    },
    [debouncedSearch],
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Search stories..."
        placeholderTextColor="#9e9e9e"
        onChangeText={handleChange}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
      />
    </View>
  );
}

export default memo(SearchBar);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fafafa',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    color: '#212121',
  },
});
