import React from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { colors, spacing } from '../theme';
import { Icon, IconName } from './Icon';
import { Muted, Text } from './Text';

export function ListRow({ icon, title, detail, value, onPress, danger, last }: { icon?: IconName; title: string; detail?: string; value?: string; onPress: () => void; danger?: boolean; last?: boolean }) {
  const c = danger ? colors.danger : colors.text;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => [styles.row, !last && styles.border, pressed && { opacity: 0.6 }]}>
      {icon && <Icon name={icon} size={19} color={c} />}
      <View style={{ flex: 1 }}>
        <Text variant="body" color={c} style={{ fontFamily: 'Inter_500Medium' }}>{title}</Text>
        {detail && <Muted>{detail}</Muted>}
      </View>
      {value && <Muted>{value}</Muted>}
      <Icon name="chevron-right" size={18} color={colors.muted} />
    </Pressable>
  );
}

export function ToggleRow({ icon, title, detail, value, onChange, last }: { icon?: IconName; title: string; detail?: string; value: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.border]}>
      {icon && <Icon name={icon} size={19} />}
      <View style={{ flex: 1 }}>
        <Text variant="body" style={{ fontFamily: 'Inter_500Medium' }}>{title}</Text>
        {detail && <Muted>{detail}</Muted>}
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={title}
        trackColor={{ true: colors.primary, false: colors.border }} thumbColor={colors.white} />
    </View>
  );
}

export function Stepper({ label, value, onChange, min, max, suffix }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string }) {
  return (
    <View style={[styles.row, styles.border]}>
      <Text variant="body" style={{ flex: 1, fontFamily: 'Inter_500Medium' }}>{label}</Text>
      <Pressable accessibilityLabel={`Decrease ${label}`} onPress={() => onChange(Math.max(min, value - 1))} style={styles.step} hitSlop={6}><Icon name="minus" size={16} /></Pressable>
      <Text variant="bodyStrong" style={{ minWidth: 56, textAlign: 'center' }}>{value}{suffix}</Text>
      <Pressable accessibilityLabel={`Increase ${label}`} onPress={() => onChange(Math.min(max, value + 1))} style={styles.step} hitSlop={6}><Icon name="plus" size={16} /></Pressable>
    </View>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  return (
    <View style={{ height: 4, backgroundColor: colors.border, borderRadius: 2, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
      <View style={{ width: `${Math.min(100, progress * 100)}%`, height: '100%', backgroundColor: colors.primary, borderRadius: 2 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 15, minHeight: 56 },
  border: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
});
