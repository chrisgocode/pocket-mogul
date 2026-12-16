import Svg, { Circle, Path } from 'react-native-svg';
import { propertyDrawings } from './propertyDrawings';
import { city, colors, sectionColors } from './tokens';

export function PropertyArt({ id }: { id: string }) {
  const drawing = propertyDrawings[id];
  if (drawing === undefined) return null;
  return (
    <Svg
      width="100%"
      height={92}
      viewBox="0 0 138 88"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Circle cx={69} cy={46} r={41} fill={colors.surfaceMuted} />
      <Circle cx={99} cy={23} r={13} fill={city.light} />
      <Path fill={city.tower} d="M7 77V55H28V43H50V64H99V36H116V57H131V77Z" />
      <Path
        fill={sectionColors.businesses}
        d="M15 76Q0 56 21 62Q17 39 33 52V76Z M119 76Q109 44 126 54Q124 62 130 61Q139 63 130 76Z"
      />
      <Path fill={drawing.color} d={drawing.walls} />
      <Path fill={city.haze} d={drawing.roof} />
      <Path fill={city.shadow} d={drawing.glass} />
      <Path fill={colors.background} d="M5 76H133L122 81H16Z" />
    </Svg>
  );
}
