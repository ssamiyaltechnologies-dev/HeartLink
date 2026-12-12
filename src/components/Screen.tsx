import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme';

export function Screen({ children, scroll, edges = ['top'], style, padded = true, footer, keyboard }: {
  children: React.ReactNode; scroll?: boolean; edges?: Edge[]; style?: ViewStyle; padded?: boolean; footer?: React.ReactNode; keyboard?: boolean;
}) {
  const inner = scroll ? (
    <ScrollView contentContainerStyle={[padded && styles.padded, { paddingBottom: spacing.xxxl }, style]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : <View style={[{ flex: 1 }, padded && styles.padded, style]}>{children}</View>;
  const body = (
    <>
      {inner}
      {footer && <View style={styles.footer}>{footer}</View>}
    </>
  );
  return (
    <SafeAreaView edges={edges} style={styles.root}>
      {keyboard ? <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{body}</KeyboardAvoidingView> : body}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  padded: { paddingHorizontal: spacing.lg },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md, backgroundColor: colors.background },
});
