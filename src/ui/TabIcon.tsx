import type { ColorValue } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './Icons';
import { colors, radius, size, spacing } from './tokens';

export function TabIcon({
  name,
  color,
  focused,
}: {
  name: IconName;
  color: ColorValue;
  focused: boolean;
}) {
  const central = name === 'home';
  return (
    <View
      style={[
        styles.icon,
        central && styles.wallet,
        central && focused && styles.active,
        !central && focused && styles.selected,
      ]}
    >
      <Icon
        name={name}
        color={central ? colors.background : color}
        size={central ? size.tabCentreIcon : size.tabIcon}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { alignItems: 'center', justifyContent: 'center' },
  wallet: {
    width: size.tabWallet,
    height: size.tabWallet,
    borderRadius: radius.pill,
    backgroundColor: colors.highlight,
    marginTop: -spacing.sm,
  },
  active: {
    width: size.tabCentre,
    height: size.tabCentre,
    marginTop: size.tabCentreLift,
    borderWidth: 2,
    borderColor: colors.goldShadow,
  },
  selected: {
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    width: size.railButton,
    height: size.tabMarkerHeight,
  },
});
