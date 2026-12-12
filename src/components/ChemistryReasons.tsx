import React from 'react';
import { View } from 'react-native';
import { ChemistryResult } from '../lib/chemistryEngine';
import { colors, radius, spacing } from '../theme';
import { Icon } from './Icon';
import { Muted, Text } from './Text';

export function ChemistryReasons({ result, name, limit }: { result: ChemistryResult; name: string; limit?: number }) {
  const reasons = limit ? result.reasons.slice(0, limit) : result.reasons;
  return (
    <View style={{ backgroundColor: colors.secondarySoft, borderRadius: radius.lg, padding: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm }}>
        <Icon name="zap" size={16} color={colors.secondaryDeep} />
        <Text variant="label" color={colors.secondaryDeep}>Why you might click</Text>
      </View>
      {reasons.length === 0 ? (
        <Muted>You and {name} have different tastes, which can be a good thing. Read their prompts and see.</Muted>
      ) : reasons.map((r) => (
        <View key={r.kind} style={{ flexDirection: 'row', gap: spacing.sm, paddingVertical: 8 }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={r.icon as never} size={14} color={colors.secondaryDeep} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong" style={{ fontSize: 14 }}>{r.title}</Text>
            <Text variant="small" color={colors.text} style={{ opacity: 0.75 }}>{r.detail}</Text>
          </View>
        </View>
      ))}
      <Muted style={{ marginTop: spacing.xs, fontSize: 12 }}>Based on what you both shared. Not a score, just a starting point.</Muted>
    </View>
  );
}
