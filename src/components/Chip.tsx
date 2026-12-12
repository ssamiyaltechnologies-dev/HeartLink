import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

export function Chip({ label, selected, onPress, icon, highlight, size = 'md' }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName; highlight?: boolean; size?: 'sm' | 'md' }) {
  const bg = selected ? colors.text : highlight ? colors.primarySoft : colors.card;
  const fg = selected ? colors.white : highlight ? colors.primaryDeep : colors.text;
  const border = selected ? colors.text : highlight ? colors.primarySoft : colors.border;
  const content = (
    <View style={[styles.chip, size === 'sm' && styles.sm, { backgroundColor: bg, borderColor: border }]}>
      {icon && <Icon name={icon} size={14} color={fg} />}
      <Text variant="small" color={fg} style={{ fontFamily: 'Inter_500Medium', fontSize: size === 'sm' ? 12.5 : 14 }}>{label}</Text>
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: !!selected }} accessibilityLabel={label} hitSlop={4}>
      {({ pressed }) => <View style={{ opacity: pressed ? 0.75 : 1 }}>{content}</View>}
    </Pressable>
  );
}

export function ChipRow({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>{children}</View>;
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill, borderWidth: 1 },
  sm: { paddingHorizontal: 10, paddingVertical: 6 },
});
