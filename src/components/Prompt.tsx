import React from 'react';
import { View } from 'react-native';
import { Prompt } from '../data/types';
import { colors, spacing } from '../theme';
import { Card } from './Card';
import { Text } from './Text';

export function PromptCard({ prompt, onPress, action }: { prompt: Prompt; onPress?: () => void; action?: React.ReactNode }) {
  return (
    <Card onPress={onPress} accessibilityLabel={`${prompt.question} ${prompt.answer}`} style={{ paddingVertical: spacing.xl }}>
      <Text variant="label" style={{ marginBottom: spacing.sm }}>{prompt.question}</Text>
      <Text variant="quote">{prompt.answer}</Text>
      {action && <View style={{ marginTop: spacing.md, alignItems: 'flex-end' }}>{action}</View>}
    </Card>
  );
}

export function SectionTitle({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.sm }}>
      <Text variant="heading" accessibilityRole="header">{children}</Text>
      {right}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing.md }} />;
}
