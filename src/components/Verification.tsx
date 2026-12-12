import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Verification } from '../data/types';
import { colors, radius, spacing } from '../theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

/** Compact verification indicators. Each check is shown separately and never as a trust score. */
export function VerificationBadges({ v, compact, dark }: { v: Verification; compact?: boolean; dark?: boolean }) {
  const items = ([
    { key: 'phone', icon: 'smartphone', label: 'Phone', on: v.phone },
    { key: 'selfie', icon: 'camera', label: 'Selfie', on: v.selfie },
    { key: 'profile', icon: 'check-circle', label: 'Profile', on: v.profile === 'verified' },
  ] as { key: string; icon: IconName; label: string; on: boolean }[]).filter((i) => i.on);
  if (!items.length) return null;
  const fg = dark ? colors.white : colors.secondaryDeep;
  return (
    <View style={styles.row} accessible accessibilityLabel={`Checks completed: ${items.map((i) => i.label).join(', ')}`}>
      {items.map((i) => (
        <View key={i.key} style={[styles.badge, { backgroundColor: dark ? 'rgba(255,255,255,0.18)' : colors.secondarySoft }]}>
          <Icon name={i.icon} size={12} color={fg} />
          {!compact && <Text variant="small" color={fg} style={{ fontSize: 12, fontFamily: 'Inter_500Medium' }}>{i.label}</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill },
});

export function PassportRow({ icon, title, status, detail, tone }: { icon: IconName; title: string; status: string; detail: string; tone: 'done' | 'pending' | 'todo' }) {
  const color = tone === 'done' ? colors.secondaryDeep : tone === 'pending' ? '#A77B2E' : colors.muted;
  const bg = tone === 'done' ? colors.secondarySoft : tone === 'pending' ? '#F6EBD6' : colors.background;
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={18} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="bodyStrong">{title}</Text>
          <Text variant="small" color={color} style={{ fontFamily: 'Inter_600SemiBold' }}>{status}</Text>
        </View>
        <Text variant="small" style={{ marginTop: 2 }}>{detail}</Text>
      </View>
    </View>
  );
}
