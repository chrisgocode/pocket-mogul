import Svg, { Circle, Path } from 'react-native-svg';
import { colors, sectionColors, size, walletInk } from '@/ui/tokens';

export function GoalBadge({ reached }: { reached: boolean }) {
  const metal = reached ? colors.gold : colors.border;
  const ribbon = reached ? sectionColors.markets : colors.surfaceMuted;
  return (
    <Svg
      width={size.rowBadge}
      height={size.rowBadge}
      viewBox="0 0 40 40"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path d="M11 20L4 37L11 35L15 40L20 26L25 40L29 35L36 37L29 20Z" fill={ribbon} />
      <Circle
        cx={20}
        cy={16}
        r={15}
        fill={metal}
        stroke={reached ? walletInk.shine : colors.locked}
        strokeWidth={2}
      />
      <Circle cx={20} cy={16} r={11} fill={reached ? colors.goldShadow : colors.surface} />
      <Path
        d="M20 7L22.6 12.8L29 13.6L24.3 18L25.5 24L20 21L14.5 24L15.7 18L11 13.6L17.4 12.8Z"
        fill={reached ? walletInk.shine : colors.locked}
      />
    </Svg>
  );
}
