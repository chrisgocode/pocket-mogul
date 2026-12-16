import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { CityLights } from './CityLights';
import { city, colors } from './tokens';

const buildings = (
  <>
    <Path
      fill={city.ice}
      opacity={0.6}
      d="M26 74h2v2h-2z M94 115h3v3h-3z M323 88h2v2h-2z M359 134h2v2h-2z M99 209h2v2h-2z M278 163h2v2h-2z M42 186h3v3h-3z M13 217h2v2h-2z M381 44h2v2h-2z M113 39h2v2h-2z M317 207h3v3h-3z M161 156h2v2h-2z M363 181h2v2h-2z"
    />
    <Path
      fill={city.light}
      d="M59 102l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z M306 114l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z M162 230l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z"
    />
    <Path
      fill={city.ice}
      opacity={0.14}
      d="M0 193h60l23 4H0z M310 247h90v-6h-46z M240 191h54l-8 2h-58z M74 270h70l-26 5H53z"
    />
    <Path
      fill={city.distant}
      d="M0 263h18v-35h10v58h26v21h26v-18h22v28h9v-40l15-8v62h9v-24h24v41h22v-17h17v22h12v-24h8v-20h13v16h22v-42h6v-7h6v7h7v38h19v-51h14v26h20v-17h10v-29h22v31h10v-35h26v43h27v145H0Z"
    />
    <Path
      fill={city.tower}
      d="M0 219h32v66h22v-31h9v-16h4v-29h2v29h5v16h7v86h8v-37h17v53h28v-30h17v52h25v-12h36v-27h22v21h28v-40h14v-24h19v45h13V234l29-13v82h14v-40h32v-65h17v258H0Z"
    />
    <Path
      fill={city.shadow}
      d="M0 292h28v-17h15v13h9v55h14v-23h25v53h14v-31h9v-18h6v18h11v52h29v-32h18v26h46v-12h17v-32h20v49h13v-33h26v-48h9v-11h21v11h9v51h14V255h10v-19h14v19h10v56h13v155H0Z"
    />
  </>
);
export function Skyline({ tint }: { tint?: string }) {
  const sky = useId();
  const veil = useId();
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={tint === undefined ? '0 0 400 480' : '0 135 400 310'}
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id={sky} x1="0" y1="0" x2="0" y2="100%">
            <Stop offset="0" stopColor={colors.background} />
            <Stop offset="0.34" stopColor={city.night} />
            <Stop offset="0.6" stopColor={tint ?? city.haze} />
            <Stop offset="0.77" stopColor={city.dusk} />
            <Stop offset="1" stopColor={colors.background} />
          </LinearGradient>
          <LinearGradient id={veil} x1="0" y1="0" x2="100%" y2="0">
            <Stop offset="0" stopColor={colors.background} />
            <Stop offset="0.34" stopColor={colors.background} />
            <Stop offset="0.86" stopColor={colors.background} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="400" height="480" fill={`url(#${sky})`} />
        {buildings}
        <CityLights />
        {tint === undefined ? null : <Rect width="400" height="480" fill={`url(#${veil})`} />}
      </Svg>
    </View>
  );
}
