import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  background: '#F7F3EC',
  primary: '#E87968',
  primaryDeep: '#C9604F',
  primarySoft: '#FBE4DF',
  text: '#292725',
  secondary: '#B9C7B0',
  secondaryDeep: '#5F7356',
  secondarySoft: '#E7EDE3',
  card: '#FFFFFF',
  muted: '#817C76',
  border: '#E8E1D6',
  borderStrong: '#D6CDBF',
  overlay: 'rgba(41,39,37,0.55)',
  danger: '#B4483A',
  white: '#FFFFFF',
} as const;

export const fonts = {
  serif: 'Fraunces_600SemiBold',
  serifMedium: 'Fraunces_500Medium',
  serifItalic: 'Fraunces_400Regular_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemibold: 'Inter_600SemiBold',
} as const;

export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;

export const type: Record<string, TextStyle> = {
  display: { fontFamily: fonts.serif, fontSize: 38, lineHeight: 44, color: colors.text, letterSpacing: -0.6 },
  title: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 34, color: colors.text, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 27, color: colors.text, letterSpacing: -0.2 },
  subheading: { fontFamily: fonts.serifMedium, fontSize: 17, lineHeight: 23, color: colors.text },
  quote: { fontFamily: fonts.serifItalic, fontSize: 20, lineHeight: 28, color: colors.text },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.text },
  bodyStrong: { fontFamily: fonts.sansSemibold, fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontFamily: fonts.sansSemibold, fontSize: 12, lineHeight: 16, color: colors.muted, letterSpacing: 0.8, textTransform: 'uppercase' },
  button: { fontFamily: fonts.sansSemibold, fontSize: 16, lineHeight: 20 },
};

export const shadow = (level: 1 | 2 | 3 = 1): ViewStyle =>
  Platform.select({
    ios: {
      shadowColor: '#3B2A20',
      shadowOpacity: level === 1 ? 0.06 : level === 2 ? 0.1 : 0.16,
      shadowRadius: level * 8,
      shadowOffset: { width: 0, height: level * 3 },
    },
    default: { elevation: level * 2, shadowColor: '#3B2A20' },
  }) as ViewStyle;

export const hitSlop = { top: 10, bottom: 10, left: 10, right: 10 };
