import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme';
import { Muted, Text } from './Text';

export function Field({ label, hint, error, prefix, style, ...rest }: TextInputProps & { label?: string; hint?: string; error?: string; prefix?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label && <Text variant="label">{label}</Text>}
      <View style={[styles.box, focused && styles.focused, !!error && { borderColor: colors.danger }]}>
        {prefix && <Text variant="bodyStrong" style={{ marginRight: spacing.xs }}>{prefix}</Text>}
        <TextInput
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          accessibilityLabel={label}
          {...rest}
          onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
          style={[styles.input, rest.multiline && { minHeight: 110, textAlignVertical: 'top', paddingTop: 14 }, style]}
        />
      </View>
      {error ? <Text variant="small" color={colors.danger}>{error}</Text> : hint ? <Muted>{hint}</Muted> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md },
  focused: { borderColor: colors.text },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 16, color: colors.text, minHeight: 52, paddingVertical: 12 },
});
