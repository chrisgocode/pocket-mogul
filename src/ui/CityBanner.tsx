import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAccent } from './Accent';
import { Skyline } from './Skyline';
import { AppText } from './Typography';
import { radius, spacing } from './tokens';

export function CityBanner({ title, children }: { title: string; children?: ReactNode }) {
  const accent = useAccent();
  return (
    <View style={styles.banner}>
      <Skyline tint={accent} />
      <View style={styles.text}>
        <AppText
          variant={children === undefined ? 'display' : 'label'}
          accessibilityRole="header"
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {title}
        </AppText>
        {children}
      </View>
    </View>
  );
}

const BANNER_HEIGHT = 86;
const styles = StyleSheet.create({
  banner: {
    minHeight: BANNER_HEIGHT,
    borderRadius: radius.lg,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  text: { width: '68%', paddingVertical: spacing.sm },
});
