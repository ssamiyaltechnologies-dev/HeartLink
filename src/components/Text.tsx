import React from 'react';
import { Text as RNText, TextProps, TextStyle } from 'react-native';
import { colors, type } from '../theme';

type Variant = keyof typeof type;

export function Text({ variant = 'body', color, style, center, ...rest }: TextProps & { variant?: Variant; color?: string; center?: boolean }) {
  const extra: { color?: string; textAlign?: TextStyle['textAlign'] } = {};
  if (color) extra.color = color;
  if (center) extra.textAlign = 'center';
  return <RNText allowFontScaling maxFontSizeMultiplier={1.4} {...rest} style={[type[variant], extra, style]} />;
}

export const Muted = (p: TextProps & { center?: boolean }) => <Text variant="small" color={colors.muted} {...p} />;
