import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../theme';
import { IconButton } from './Button';
import { Muted, Text } from './Text';

export function Header({ title, subtitle, back, right, large }: { title?: string; subtitle?: string; back?: boolean | (() => void); right?: React.ReactNode; large?: boolean }) {
  const nav = useNavigation();
  return (
    <View style={styles.wrap}>
      {(back || right) && (
        <View style={styles.bar}>
          {back ? <IconButton icon="arrow-left" label="Go back" onPress={typeof back === 'function' ? back : () => nav.goBack()} /> : <View />}
          {!large && title ? <Text variant="subheading" numberOfLines={1} style={{ flex: 1, textAlign: 'center', marginHorizontal: spacing.sm }}>{title}</Text> : <View style={{ flex: 1 }} />}
          {right ?? <View style={{ width: 44 }} />}
        </View>
      )}
      {(large || !(back || right)) && title ? (
        <View style={{ marginTop: back || right ? spacing.md : spacing.sm }}>
          <Text variant="title" accessibilityRole="header">{title}</Text>
          {subtitle ? <Muted style={{ marginTop: 4, fontSize: 14 }}>{subtitle}</Muted> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: spacing.sm, paddingBottom: spacing.md },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
