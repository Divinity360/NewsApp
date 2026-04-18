module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    'react-native-mmkv': '<rootDir>/__mocks__/react-native-mmkv.js',
    '@react-native-community/netinfo':
      '@react-native-community/netinfo/jest/netinfo-mock.js',
    'ReactNativePrivateInterface':
      '<rootDir>/__mocks__/ReactNativePrivateInterface.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-gesture-handler|react-native-screens|react-native-safe-area-context|react-native-reanimated|react-native-mmkv)/)',
  ],
};
