import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../theme';
import { Icon, IconName } from './Icon';
import { Muted, Text } from './Text';

export function Sheet({ visible, onClose, title, subtitle, children }: { visible: boolean; onClose: () => void; title?: string; subtitle?: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.handle} />
        {title && <Text variant="heading" style={{ marginBottom: subtitle ? 4 : spacing.md }}>{title}</Text>}
        {subtitle && <Muted style={{ marginBottom: spacing.md }}>{subtitle}</Muted>}
        <ScrollView bounces={false} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </View>
    </Modal>
  );
}

export function SheetOption({ icon, label, onPress, danger, detail }: { icon: IconName; label: string; onPress: () => void; danger?: boolean; detail?: string }) {
  const c = danger ? colors.danger : colors.text;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.background }]}>
      <Icon name={icon} size={20} color={c} />
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" color={c}>{label}</Text>
        {detail && <Muted>{detail}</Muted>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, maxHeight: '88%' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.md },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 14, paddingHorizontal: spacing.xs, borderRadius: radius.sm },
});
