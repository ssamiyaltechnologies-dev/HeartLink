import React from 'react';
import { Image, View } from 'react-native';
import { colors, spacing } from '../theme';
import { Text } from './Text';

export function BrandMark({ size = 56 }: { size?: number }) {
  return <Image source={require('../../assets/splash-icon.png')} style={{ width: size, height: size }} accessibilityIgnoresInvertColors />;
}

export function Wordmark({ light }: { light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <BrandMark size={30} />
      <Text variant="heading" color={light ? colors.white : colors.text} style={{ fontSize: 22 }}>Chemistry</Text>
    </View>
  );
}
