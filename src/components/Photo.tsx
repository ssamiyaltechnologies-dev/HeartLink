import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';
import { PhotoSource } from '../data/types';
import { colors } from '../theme';

export const toSource = (p: PhotoSource) => (typeof p === 'number' ? p : { uri: p });

export function Photo({ source, style, label }: { source: PhotoSource; style?: StyleProp<ImageStyle>; label?: string }) {
  return <Image source={toSource(source)} style={[{ backgroundColor: colors.secondarySoft }, style]} resizeMode="cover" accessibilityLabel={label} accessible={!!label} />;
}

export function Avatar({ source, size = 48, ring }: { source?: PhotoSource; size?: number; ring?: boolean }) {
  if (!source) return <Image source={undefined} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.secondarySoft }} />;
  return <Photo source={source} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: ring ? 2 : 0, borderColor: colors.primary }} />;
}
