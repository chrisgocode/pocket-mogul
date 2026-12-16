import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radius, size } from './tokens';
import { businessDrawings } from './businessDrawings';

export function BusinessArt({ id }: { id: string }) {
  const drawing = businessDrawings[id] ?? [];
  return (
    <View style={styles.art} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <Svg
        width={size.tileArt}
        height={size.tileArt}
        viewBox="0 0 100 100"
        accessibilityElementsHidden
      >
        {drawing.map((layer) => (
          <Path key={layer.d} {...layer} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  art: {
    width: size.tileArt,
    height: size.tileArt,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
