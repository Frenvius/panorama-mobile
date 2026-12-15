import React from 'react';
import { View, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

type TabIconName = React.ComponentProps<typeof Feather>['name'];

const TAB_ICONS: Record<string, TabIconName> = {
  index: 'home',
  tiles: 'grid',
  hosts: 'monitor'
};

const TAB_LABELS: Record<string, string> = {
  index: 'Home',
  tiles: 'Tiles',
  hosts: 'Hosts'
};

interface TabBarNavigation {
  emit: (args: { type: string; target: string; canPreventDefault: boolean }) => { defaultPrevented: boolean };
  navigate: (name: string) => void;
}

interface TabBarProps {
  state: { index: number; routes: Array<{ key: string; name: string }> };
  descriptors: Record<string, { options: { tabBarAccessibilityLabel?: string } }>;
  navigation?: TabBarNavigation;
  navigateToTab?: (routeKey: string) => void;
}

const TabBar = ({ state, descriptors, navigation, navigateToTab }: TabBarProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 6 }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const icon = TAB_ICONS[route.name] ?? 'circle';
        const label = options.tabBarAccessibilityLabel ?? TAB_LABELS[route.name] ?? route.name;
        const iconColor = focused ? COLORS.strong : COLORS.dim;

        const handlePress = () => {
          if (navigateToTab) { navigateToTab(route.key); return; }
          if (!navigation) return;
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <Pressable
            key={route.key}
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={handlePress}
            style={[styles.tab, focused && styles.tabActive]}
          >
            <Feather name={icon} size={22} color={iconColor} />
          </Pressable>
        );
      })}
    </View>
  );
};

export default TabBar;
