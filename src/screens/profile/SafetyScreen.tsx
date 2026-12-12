import React from 'react';
import { Linking, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { Muted, Text } from '../../components/Text';
import { colors, spacing } from '../../theme';

const TIPS: [string, string, string][] = [
  ['message-circle', 'Keep chats on Chemistry', 'Until you trust someone, there’s no need to share your number or social handles.'],
  ['dollar-sign', 'Never send money', 'No matter the story. Report anyone who asks.'],
  ['map-pin', 'Meet in public', 'Pick busy places and arrange your own travel there and back.'],
  ['users', 'Tell a friend', 'Share where you’re going with a trusted contact from your plan.'],
  ['eye-off', 'Protect your location', 'We never show your exact location. Avoid sharing your home or office address early on.'],
  ['flag', 'Report anything off', 'Reports are confidential, and our team reviews every one.'],
];

export function SafetyScreen() {
  return (
    <Screen scroll>
      <Header back title="Safety centre" subtitle="Dating should feel good. Here’s how we help." large />
      <Card style={{ gap: spacing.lg }}>
        {TIPS.map(([icon, title, body]) => (
          <View key={title} style={{ flexDirection: 'row', gap: spacing.md }}>
            <Icon name={icon as never} size={18} color={colors.primaryDeep} />
            <View style={{ flex: 1 }}><Text variant="bodyStrong">{title}</Text><Muted>{body}</Muted></View>
          </View>
        ))}
      </Card>
      <Card style={{ marginTop: spacing.md, gap: spacing.sm }}>
        <Text variant="subheading">Where to find controls</Text>
        <Muted>On any profile, tap ••• to report or block. In a chat, tap the menu at the top right to unmatch, report or block. Blocking hides you from each other everywhere.</Muted>
      </Card>
      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Button title="Emergency: call 112" kind="danger" icon="phone" onPress={() => Linking.openURL('tel:112').catch(() => {})} />
        <Button title="Women helpline: 181" kind="secondary" icon="phone" onPress={() => Linking.openURL('tel:181').catch(() => {})} />
      </View>
    </Screen>
  );
}
