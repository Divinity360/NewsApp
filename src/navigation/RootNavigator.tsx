import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {RootTabParamList} from './types';
import ArticleStack from './ArticleStack';
import BookmarksScreen from '../features/bookmarks/screens/BookmarksScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootNavigator(): React.JSX.Element {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Feed"
        component={ArticleStack}
        options={{headerShown: false, tabBarLabel: 'Feed'}}
      />
      <Tab.Screen
        name="Bookmarks"
        component={BookmarksScreen}
        options={{title: 'Bookmarks', tabBarLabel: 'Bookmarks'}}
      />
    </Tab.Navigator>
  );
}
