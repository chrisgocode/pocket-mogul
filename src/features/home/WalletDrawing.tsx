import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { colors, walletInk as ink } from '@/ui/tokens';

import { WalletMoney } from './WalletMoney';
import type { WalletArtwork } from './walletArtwork';

const stitching = (
  <>
    <Path
      d="M38 117Q38 96 56 96H198Q211 96 214 109"
      stroke={ink.rim}
      opacity={0.65}
      fill="none"
      strokeWidth={3}
    />
    <Rect
      x={45}
      y={104}
      width={162}
      height={87}
      rx={12}
      fill="none"
      stroke={ink.rim}
      strokeDasharray="4 4"
      strokeWidth={2}
      opacity={0.65}
    />
    <Path d="M68 141L84 129L100 141L84 165Z" fill={ink.edge} opacity={0.4} />
    <Path d="M68 138L84 126L100 138L84 162Z" fill={colors.gold} />
    <Path d="M68 138L84 126L100 138H88L84 162L80 138Z" fill={ink.shine} />
  </>
);
const stud = (
  <>
    <Circle cx={179} cy={146} r={12} fill={ink.brass} />
    <Circle cx={179} cy={143} r={11} fill={colors.gold} stroke={ink.shine} strokeWidth={2} />
    <Circle cx={176} cy={140} r={3} fill={ink.shine} />
  </>
);
const face = { x: 34, y: 92, width: 184, height: 111, rx: 21, stroke: ink.edge, strokeWidth: 5 };
const clasp = { x: 155, y: 123, width: 69, height: 44, rx: 14, stroke: ink.edge, strokeWidth: 4 };
export function WalletDrawing({ artwork }: { artwork: WalletArtwork }) {
  const leather = useId();
  return (
    <Svg width="100%" height="100%" viewBox="0 0 256 230" accessibilityElementsHidden>
      <Defs>
        <LinearGradient id={leather} x1="18%" y1="0" x2="68%" y2="100%">
          <Stop offset="0" stopColor={ink.rim} stopOpacity={0.54} />
          <Stop offset="0.36" stopColor={ink.rim} stopOpacity={0} />
          <Stop offset="1" stopColor={ink.edge} stopOpacity={0.45} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={130} cy={215} rx={76} ry={8} fill={ink.edge} opacity={0.48} />
      <G transform="rotate(-7 128 130)" strokeLinejoin="round">
        <Path
          fill={artwork.color}
          stroke={ink.edge}
          strokeWidth={5}
          d="M34 96Q34 80 48 78L191 56Q204 54 204 68V166L34 177Z"
        />
        <Path fill={ink.edge} d="M39 96Q39 85 50 84L197 63V132H39Z" />
        <WalletMoney />
        <Rect {...face} fill={artwork.color} />
        <Rect x={36} y={94} width={180} height={107} rx={19} fill={`url(#${leather})`} />
        {stitching}
        <Rect x={154} y={127} width={69} height={45} rx={15} fill={ink.edge} opacity={0.55} />
        <Rect {...clasp} fill={artwork.color} />
        <Rect x={157} y={125} width={65} height={40} rx={12} fill={`url(#${leather})`} />
        {stud}
      </G>
    </Svg>
  );
}
