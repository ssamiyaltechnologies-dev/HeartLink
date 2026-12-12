import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../components/Icon';
import { Text } from '../components/Text';
import { LoadingState } from '../components/States';
import { useApp } from '../state/AppStore';
import { colors, shadow } from '../theme';
import { OtpScreen } from '../screens/auth/OtpScreen';
import { SignInScreen } from '../screens/auth/SignInScreen';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { DiscoverScreen } from '../screens/discover/DiscoverScreen';
import { ProfileDetailScreen } from '../screens/discover/ProfileDetailScreen';
import { LikesScreen } from '../screens/likes/LikesScreen';
import { ChatScreen } from '../screens/matches/ChatScreen';
import { MatchesScreen } from '../screens/matches/MatchesScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { PlanCreateScreen } from '../screens/plans/PlanCreateScreen';
import { PlanDetailScreen } from '../screens/plans/PlanDetailScreen';
import { PlansScreen } from '../screens/plans/PlansScreen';
import { AccountStatusScreen } from '../screens/profile/AccountStatusScreen';
import { BlockedUsersScreen } from '../screens/profile/BlockedUsersScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { PassportScreen } from '../screens/profile/PassportScreen';
import { PreferencesScreen } from '../screens/profile/PreferencesScreen';
import { ProfilePreviewScreen } from '../screens/profile/ProfilePreviewScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { SafetyScreen } from '../screens/profile/SafetyScreen';
import { SettingsScreen } from '../screens/profile/SettingsScreen';
import { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, IconName> = {
  Discover: 'sun', Likes: 'heart', Matches: 'message-circle', Plans: 'map', Profile: 'user',
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { state: app } = useApp();
  const badges: Partial<Record<keyof TabParamList, number>> = {
    Likes: app.incomingLikes.length,
    Matches: app.matches.reduce((n, m) => n + m.unread, 0),
  };
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const name = route.name as keyof TabParamList;
        const badge = badges[name];
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={`${name}${badge ? `, ${badge} new` : ''}`}
            onPress={() => {
              const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
            }}
            style={styles.item}
          >
            <View>
              <Icon name={TAB_ICONS[name]} size={22} color={focused ? colors.primary : colors.muted} />
              {!!badge && <View style={styles.badge}><Text variant="small" color={colors.white} style={{ fontSize: 10, lineHeight: 13, fontFamily: 'Inter_600SemiBold' }}>{badge > 9 ? '9+' : badge}</Text></View>}
            </View>
            <Text variant="small" color={focused ? colors.text : colors.muted} style={{ fontSize: 11, marginTop: 3, fontFamily: focused ? 'Inter_600SemiBold' : 'Inter_500Medium' }}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Tabs() {
  return (
    <Tab.Navigator tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Likes" component={LikesScreen} />
      <Tab.Screen name="Matches" component={MatchesScreen} />
      <Tab.Screen name="Plans" component={PlansScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.primary, card: colors.card, text: colors.text, border: colors.border } };

export function RootNavigator() {
  const { state } = useApp();
  if (!state.hydrated) return <LoadingState label="Opening Chemistry" />;
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.background } }}>
        {state.auth === 'signed-out' ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="Otp" component={OtpScreen} />
          </>
        ) : state.auth === 'onboarding' ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : state.deletionRequestedAt ? (
          <Stack.Screen name="AccountStatus" component={AccountStatusScreen} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="ProfilePreview" component={ProfilePreviewScreen} options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Preferences" component={PreferencesScreen} />
            <Stack.Screen name="Passport" component={PassportScreen} />
            <Stack.Screen name="BlockedUsers" component={BlockedUsersScreen} />
            <Stack.Screen name="PlanCreate" component={PlanCreateScreen} options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="PlanDetail" component={PlanDetailScreen} />
            <Stack.Screen name="Safety" component={SafetyScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: colors.card, paddingTop: 10, borderTopLeftRadius: 22, borderTopRightRadius: 22, ...shadow(2) },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  badge: { position: 'absolute', top: -5, right: -10, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: colors.card },
});
