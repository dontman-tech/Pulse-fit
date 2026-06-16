import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors, radius, spacing } from '@/theme';
import { HomeScreen } from '@/screens/HomeScreen';
import { PlansScreen } from '@/screens/PlansScreen';
import { ProgressScreen } from '@/screens/ProgressScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const icons: Record<string, string> = {
  Home: '◉',
  Plans: '📋',
  Progress: '📈',
  Profile: '👤',
};

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const icon = icons[route.name] ?? '•';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tabBtn}
              android_ripple={{ color: 'transparent' }}
            >
              <View
                style={[
                  styles.tabInner,
                  isFocused && { backgroundColor: `${colors.primary}26` },
                ]}
              >
                <Text
                  style={[
                    styles.icon,
                    isFocused
                      ? { color: colors.primary }
                      : { color: colors.textMuted },
                  ]}
                >
                  {route.name === 'Plans' ? '🔥' : icon}
                </Text>
                <Text
                  style={[
                    styles.label,
                    isFocused
                      ? { color: colors.text }
                      : { color: colors.textMuted },
                  ]}
                >
                  {options.title ?? route.name}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Tabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(p) => <CustomTabBar {...p} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Plans" component={PlansScreen} options={{ title: 'Workouts' }} />
      <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: 'Progress' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.bgElevated,
    borderRadius: radius.xl,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  tabBtn: {
    flex: 1,
  },
  tabInner: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  icon: {
    fontSize: 18,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
  },
});
