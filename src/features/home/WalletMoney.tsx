import { Circle, G, Path, Rect } from 'react-native-svg';

import { colors, walletInk as ink } from '@/ui/tokens';

const coin = (
  <G transform="rotate(24 202 38)">
    <Rect
      x={182}
      y={21}
      width={43}
      height={37}
      rx={18}
      fill={ink.brass}
      stroke={ink.edge}
      strokeWidth={3}
    />
    <Circle cx={201} cy={39} r={18} fill={colors.gold} stroke={ink.shine} strokeWidth={3} />
    <Path
      d="M201 27V51M207 34C207 29 194 29 195 35S207 38 207 43S195 49 195 44"
      fill="none"
      stroke={ink.brass}
      strokeWidth={3}
      strokeLinecap="round"
    />
  </G>
);
export function WalletMoney() {
  return (
    <G>
      <Path fill={ink.bill} stroke={ink.edge} strokeWidth={4} d="M76 94L54 53L109 27L143 94Z" />
      <Path fill={ink.paper} d="M80 92L63 56L105 36L133 92Z" />
      <Path fill={ink.print} d="M83 92L69 59L104 43L124 92Z" />
      <Path fill={ink.paper} stroke={ink.edge} strokeWidth={4} d="M94 93L107 33L179 49L168 93Z" />
      <Path
        fill={ink.bill}
        stroke={ink.print}
        strokeWidth={3}
        d="M101 91L110 53Q118 55 121 44L161 53Q160 63 169 65L162 92Z"
      />
      <Circle cx={133} cy={79} r={16} fill={ink.print} />
      <Path
        d="M136 69L130 88M140 75Q139 71 134 71Q126 72 133 78Q140 84 132 85Q126 85 126 81"
        fill="none"
        stroke={ink.paper}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path d="M151 93L192 68L208 93Z" fill={colors.highlight} stroke={ink.edge} strokeWidth={4} />
      {coin}
      <Path
        fill={ink.shine}
        d="M32 45Q34 57 43 58Q34 60 32 71Q30 60 21 58Q30 57 32 45Z M171 5L173 13L181 15L173 17L171 25L169 17L161 15L169 13Z M235 76L238 86L246 88L238 90L235 100L233 90L225 88L233 86Z M18 136L20 144L27 146L20 148L18 156L16 148L9 146L16 144Z"
      />
    </G>
  );
}
