import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ArticleStackParamList} from './types';
import ArticleListScreen from '../features/articles/screens/ArticleListScreen';
import ArticleDetailScreen from '../features/articles/screens/ArticleDetailScreen';

const Stack = createNativeStackNavigator<ArticleStackParamList>();

export default function ArticleStack(): React.JSX.Element {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ArticleList"
        component={ArticleListScreen}
        options={{title: 'Top Stories'}}
      />
      <Stack.Screen
        name="ArticleDetail"
        component={ArticleDetailScreen}
        options={{title: ''}}
      />
    </Stack.Navigator>
  );
}
