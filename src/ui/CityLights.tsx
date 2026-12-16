import { useId } from 'react';
import { Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { city, colors } from './tokens';

export function CityLights() {
  const shade = useId();
  return (
    <G>
      <Defs>
        <LinearGradient id={shade} x1="0" y1="0" x2="0" y2="100%">
          <Stop offset="0" stopColor={colors.background} stopOpacity={0} />
          <Stop offset="0.78" stopColor={colors.background} />
        </LinearGradient>
      </Defs>
      <Path
        fill={city.neon}
        d="M0 222h26v3H0z M57 259h21v3H57z M310 236l25-11v4l-25 11z M352 265h26v3h-26z M0 293h50v3H0z M66 321h24v3H66z M355 256h30v3h-30z M301 314h37v3h-37z"
      />
      <Path
        fill={city.dusk}
        d="M66 208h4v4h-4z M116 323h3v3h-3z M366 235h8v3h-8z M313 299h14v3h-14z"
      />
      <Path
        stroke={city.ice}
        opacity={0.5}
        strokeWidth={3}
        strokeDasharray="4 5"
        d="M4 234h20 M4 243h20 M4 266h20 M58 270h20 M58 282h20 M58 294h20 M58 306h20 M94 310v37 M312 248h21 M312 258h21 M312 278h21 M312 288h21 M286 307v29 M10 304h35 M10 315h35 M10 337h35 M10 348h35 M71 337h16 M71 356h16 M307 325h27 M307 335h27 M307 354h27 M359 267h24 M359 279h24 M359 302h24 M359 326h24 M359 349h24"
      />
      <Path
        stroke={city.light}
        strokeWidth={3}
        strokeDasharray="5 4"
        d="M9 253h15 M58 282h13 M67 306h9 M322 268h10 M312 278h10 M19 304h11 M10 326h29 M28 348h12 M72 346h15 M111 355h11 M111 364h11 M168 380h9 M246 354h14 M246 369h14 M306 344h23 M318 354h15 M359 291h23 M368 302h12 M359 314h12 M359 338h22"
      />
      <Path
        fill={colors.background}
        d="M0 365h28v-14h9v14h18v25h21v-10h42v31h30v-17h52v25h54v-17h22v-25h37v12h18v-20h41v-26h28v138H0Z"
      />
      <Rect y={300} width={400} height={180} fill={`url(#${shade})`} />
    </G>
  );
}
