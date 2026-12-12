import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadow, spacing } from '../theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

type Kind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark';

interface Props {
  title: string;
  onPress: () => void;
  kind?: Kind;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  small?: boolean;
  accessibilityHint?: string;
}

const palette: Record<Kind, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.primary, fg: colors.white },
  dark: { bg: colors.text, fg: colors.white },
  secondary: { bg: colors.card, fg: colors.text, border: colors.borderStrong },
  ghost: { bg: 'transparent', fg: colors.text },
  danger: { bg: colors.card, fg: colors.danger, border: '#E9C3BC' },
};

export function Button({ title, onPress, kind = 'primary', icon, disabled, loading, style, small, accessibilityHint }: Props) {
  const p = palette[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        { backgroundColor: p.bg, borderColor: p.border ?? 'transparent', borderWidth: p.border ? 1 : 0 },
        kind === 'primary' && !disabled && shadow(1),
        (disabled) && { opacity: 0.4 },
        pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={p.fg} /> : (
        <View style={styles.row}>
          {icon && <Icon name={icon} size={small ? 16 : 18} color={p.fg} />}
          <Text variant="button" color={p.fg} style={small ? { fontSize: 14 } : undefined}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, label, size = 44, tone = 'light', iconColor }: { icon: IconName; onPress: () => void; label: string; size?: number; tone?: 'light' | 'primary' | 'clear'; iconColor?: string }) {
  const bg = tone === 'primary' ? colors.primary : tone === 'clear' ? 'transparent' : colors.card;
  const fg = iconColor ?? (tone === 'primary' ? colors.white : colors.text);
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} hitSlop={8}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, tone !== 'clear' && shadow(1), pressed && { opacity: 0.7 }]}
    >
      <Icon name={icon} size={size * 0.45} color={fg} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 54, borderRadius: radius.pill, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center' },
  small: { minHeight: 40, paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
