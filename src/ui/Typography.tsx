import { useContext } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

import { FontsReady } from './AppTheme';
import { colors, type } from './tokens';

type Variant = keyof typeof type;

export function AppText({
  variant = 'body',
  muted = false,
  style,
  ...rest
}: TextProps & { variant?: Variant; muted?: boolean }) {
  const ready = useContext(FontsReady);
  const weight = type[variant].fontWeight;
  const face = weight === '900' ? faces.NunitoBlack : faces.NunitoExtraBold;
  const display = ready && (weight === '800' || weight === '900');
  return (
    <Text
      style={[
        type[variant],
        { color: muted ? colors.textMuted : colors.text },
        style,
        display && face,
      ]}
      {...rest}
    />
  );
}
const faces = StyleSheet.create({
  NunitoBlack: { fontFamily: 'NunitoBlack', fontWeight: 'normal' },
  NunitoExtraBold: { fontFamily: 'NunitoExtraBold', fontWeight: 'normal' },
});
