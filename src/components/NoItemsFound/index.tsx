import React, { useRef } from 'react';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  G,
  Rect,
  Path,
  Circle,
  Text as SvgText,
} from 'react-native-svg';

type NoItemsFoundSvgProps = {
  width?: number;
  accent?: string; // default: #FFE600
  label?: string; // default: "No items found"
};

export function NoItemsFoundSvg({
  width = 320,
  accent = '#FFE600',
  label = 'No items found',
}: NoItemsFoundSvgProps) {
  const height = (220 / 320) * width;

  const idsRef = useRef({
    accentGlow: `accentGlow_${Math.random().toString(36).slice(2, 8)}`,
  });
  const ids = idsRef.current;

  // Centers the whole illustration (document + badge) inside the 320 viewBox.
  // Without this, the right badge makes it look shifted right.
  const ART_SHIFT_X = -10.1;

  return (
    <Svg width={width} height={height} viewBox="0 0 320 220" accessibilityLabel="No items found">
      <Defs>
        <LinearGradient
          id={ids.accentGlow}
          x1="150"
          y1="40"
          x2="290"
          y2="190"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor={accent} stopOpacity={0} />
          <Stop offset="45%" stopColor={accent} stopOpacity={0.28} />
          <Stop offset="70%" stopColor={accent} stopOpacity={1} />
          <Stop offset="100%" stopColor={accent} stopOpacity={0} />
        </LinearGradient>
      </Defs>

      {/* ARTWORK (centered as a whole) */}
      <G transform={`translate(${ART_SHIFT_X} 0)`}>
        {/* soft shadow base */}
        <Rect x="90" y="76" width="148" height="104" rx="18" fill="#000" opacity={0.06} />

        {/* document */}
        <Rect
          x="90"
          y="70"
          width="148"
          height="104"
          rx="18"
          fill="#fff"
          stroke="#0B0B0B"
          strokeOpacity={0.12}
          strokeWidth={2}
        />
        <Path
          d="M108 92H220"
          stroke="#0B0B0B"
          strokeOpacity={0.08}
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* empty lines */}
        <Path
          d="M108 112H214"
          stroke="#0B0B0B"
          strokeOpacity={0.1}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <Path
          d="M108 130H192"
          stroke="#0B0B0B"
          strokeOpacity={0.08}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <Path
          d="M108 148H204"
          stroke="#0B0B0B"
          strokeOpacity={0.06}
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* top accent pill */}
        <G>
          <Rect x="118" y="54" width="84" height="26" rx="13" fill={accent} opacity={0.95} />
          <Path
            d="M135 67H185"
            stroke="#0B0B0B"
            strokeOpacity={0.35}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </G>

        {/* X / close badge */}
        <G>
          {/* badge shadow */}
          <Circle cx="244" cy="142" r="22" fill="#000" opacity={0.06} />
          {/* badge body */}
          <Circle
            cx="244"
            cy="138"
            r="22"
            fill="#fff"
            stroke="#0B0B0B"
            strokeOpacity={0.14}
            strokeWidth={3}
          />

          {/* accent ring */}
          <Circle
            cx="244"
            cy="138"
            r="22"
            fill="none"
            stroke={`url(#${ids.accentGlow})`}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray="44 120"
            strokeDashoffset="18"
            opacity={0.95}
          />

          {/* X icon */}
          <Path
            d="M236 130L252 146"
            stroke="#0B0B0B"
            strokeOpacity={0.52}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <Path
            d="M252 130L236 146"
            stroke="#0B0B0B"
            strokeOpacity={0.52}
            strokeWidth={6}
            strokeLinecap="round"
          />

          {/* tiny accent dot */}
          <Circle cx="262" cy="156" r="4.2" fill={accent} opacity={0.95} />
        </G>
        {/* caption (stays centered in the viewBox) */}
        <SvgText
          x="160"
          y="200"
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="#555555"
          opacity={0.82}
        >
          {label}
        </SvgText>
      </G>
    </Svg>
  );
}
