import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { colors, spacing } from '../theme';
import { Button } from './Button';
import { Icon, IconName } from './Icon';
import { Muted, Text } from './Text';

export function EmptyState({ icon, title, body, action, onAction, secondary, onSecondary }: { icon: IconName; title: string; body: string; action?: string; onAction?: () => void; secondary?: string; onSecondary?: () => void }) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.xxxl, gap: spacing.sm }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
        <Icon name={icon} size={28} color={colors.primaryDeep} />
      </View>
      <Text variant="heading" center>{title}</Text>
      <Muted center style={{ fontSize: 15, lineHeight: 22 }}>{body}</Muted>
      {action && onAction && <Button title={action} onPress={onAction} style={{ marginTop: spacing.md, alignSelf: 'stretch' }} />}
      {secondary && onSecondary && <Button title={secondary} kind="ghost" onPress={onSecondary} />}
    </View>
  );
}

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.background }}>
      <ActivityIndicator color={colors.primary} />
      <Muted>{label}</Muted>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <EmptyState icon="alert-circle" title="Something went wrong" body={message} action="Try again" onAction={onRetry} />;
}
