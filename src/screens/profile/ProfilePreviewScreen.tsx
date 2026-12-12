import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { IconButton } from '../../components/Button';
import { ProfileView } from '../../components/ProfileView';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { useApp } from '../../state/AppStore';
import { spacing } from '../../theme';

export function ProfilePreviewScreen() {
  const nav = useNavigation();
  const { me } = useApp();
  return (
    <Screen padded={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
        <IconButton icon="chevron-down" label="Close preview" onPress={() => nav.goBack()} />
        <View style={{ alignItems: 'center' }}><Text variant="subheading">Preview</Text><Muted>How others see you</Muted></View>
        <IconButton icon="edit-2" label="Edit profile" onPress={() => { nav.goBack(); nav.navigate('EditProfile'); }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl }}>
        <ProfileView profile={{ ...me, distanceKm: 0 }} isSelf />
      </ScrollView>
    </Screen>
  );
}
