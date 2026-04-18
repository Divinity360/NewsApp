import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {SortKey} from '../types';

interface Props {
  current: SortKey;
  onChange: (key: SortKey) => void;
}

function SortToggle({current, onChange}: Props): React.JSX.Element {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>Sort:</Text>
      {(['score', 'time'] as SortKey[]).map(key => (
        <TouchableOpacity
          key={key}
          style={[styles.btn, current === key && styles.active]}
          onPress={() => onChange(key)}>
          <Text style={[styles.btnText, current === key && styles.activeText]}>
            {key === 'score' ? 'Top' : 'New'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default memo(SortToggle);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fafafa',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  label: {fontSize: 13, color: '#757575', marginRight: 8},
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#bdbdbd',
    marginRight: 6,
  },
  active: {backgroundColor: '#ff6600', borderColor: '#ff6600'},
  btnText: {fontSize: 13, color: '#424242'},
  activeText: {color: '#fff', fontWeight: '600'},
});
