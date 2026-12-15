import React from 'react';
import { Tabs } from 'expo-router';

import TabBar from '~/components/commons/TabBar';
import { COLORS } from '~/usecase/util/constants';

const SCREEN_OPTIONS = { headerShown: false, sceneStyle: { backgroundColor: COLORS.window } };

const renderTabBar = (props: React.ComponentProps<typeof TabBar>) => <TabBar {...props} />;

const TabsLayout = () => (
  <Tabs tabBar={renderTabBar} screenOptions={SCREEN_OPTIONS}>
    <Tabs.Screen name="index" />
    <Tabs.Screen name="tiles" />
    <Tabs.Screen name="hosts" />
  </Tabs>
);

export default TabsLayout;
