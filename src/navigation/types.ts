export type RootStackParamList = {
  Welcome: undefined;
  SignIn: { method: 'phone' | 'email' };
  Otp: { method: 'phone' | 'email'; contact: string };
  Onboarding: undefined;
  AccountStatus: undefined;
  Tabs: undefined;
  ProfileDetail: { id: string; source: 'discover' | 'likes' | 'match' };
  Chat: { id: string };
  EditProfile: undefined;
  ProfilePreview: undefined;
  Settings: undefined;
  Preferences: undefined;
  Passport: undefined;
  BlockedUsers: undefined;
  PlanCreate: { profileId?: string; placeId?: string };
  PlanDetail: { id: string };
  Safety: undefined;
};

export type TabParamList = {
  Discover: undefined;
  Likes: undefined;
  Matches: undefined;
  Plans: undefined;
  Profile: undefined;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
