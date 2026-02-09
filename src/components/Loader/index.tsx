import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
  G,
  Rect,
  Path,
  Circle,
  Text as SvgText,
} from 'react-native-svg';

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

type SearchingSvgProps = {
  width?: number;
  accent?: string; // default: #FFE600
  label?: string; // default: "Searching…"
};

export function SearchingSvg({
  width = 320,
  accent = '#FFE600',
  label = 'Searching…',
}: SearchingSvgProps) {
  const height = (220 / 320) * width;

  // Stable ids (avoid collisions if rendering multiple svgs)
  const idsRef = useRef({
    accentGlow: `accentGlow_${Math.random().toString(36).slice(2, 8)}`,
    lensClip: `lensClip_${Math.random().toString(36).slice(2, 8)}`,
  });
  const ids = idsRef.current;

  // Animation values
  const motion = useRef(new Animated.Value(0)).current; // magnifier bob/tilt
  const ring = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;
  const dot = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const motionLoop = Animated.loop(
      Animated.timing(motion, {
        toValue: 1,
        duration: 1500, // a bit slower = smoother bob
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false, // SVG props
      })
    );

    const ringLoop = Animated.loop(
      Animated.timing(ring, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );

    const sweepLoop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: 1250,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })
    );

    const dotLoop = Animated.loop(
      Animated.timing(dot, {
        toValue: 1,
        duration: 900,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      })
    );

    motionLoop.start();
    ringLoop.start();
    sweepLoop.start();
    dotLoop.start();

    return () => {
      motionLoop.stop();
      ringLoop.stop();
      sweepLoop.stop();
      dotLoop.stop();
    };
  }, [motion, ring, sweep, dot]);

  /**
   * ✅ Center the entire illustration (doc + magnifier)
   * Your right-most accent dot/handle makes the art look shifted right.
   * This value centers the *combined* visual in the 320 viewBox.
   */
  const ART_SHIFT_X = -10.1;

  // ✅ Smooth magnifier movement (up AND down)
  const translateX = motion.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 0], // keep horizontal stable to feel "perfectly centered"
  });

  const translateY = motion.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [-7, 7, -7], // true bob up/down, seamless loop
  });

  // ✅ Gentle symmetric tilt (no drifting)
  const rotation = motion.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [-6, 6, -6], // degrees
  });

  // Ring dash offset
  const dashOffset = ring.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -160],
  });

  // Sweep highlight inside lens
  const sweepX = sweep.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [204, 254, 204],
  });

  // Accent dot pulse
  const dotR = dot.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [4.2, 5.0, 4.2],
  });

  const dotOpacity = dot.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.75, 1, 0.75],
  });

  return (
    <Svg width={width} height={height} viewBox="0 0 320 220" accessibilityLabel="Searching">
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
          <Stop offset="45%" stopColor={accent} stopOpacity={0.3} />
          <Stop offset="70%" stopColor={accent} stopOpacity={1} />
          <Stop offset="100%" stopColor={accent} stopOpacity={0} />
        </LinearGradient>

        {/* ✅ Make clipPath coordinates behave predictably */}
        <ClipPath id={ids.lensClip} clipPathUnits="userSpaceOnUse">
          <Circle cx="232" cy="128" r="18.5" />
        </ClipPath>
      </Defs>

      {/* CENTERED ARTWORK */}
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

        {/* list lines */}
        <Path
          d="M108 112H214"
          stroke="#0B0B0B"
          strokeOpacity={0.11}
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

        {/* magnifier scanning (smooth bob) */}
        <AnimatedG
          transform={[{ translateX: translateX as any }, { translateY: translateY as any }]}
        >
          <AnimatedG rotation={rotation as any} originX={232} originY={128}>
            {/* handle shadow */}
            <Path
              d="M247 146L268 167"
              stroke="#000"
              strokeOpacity={0.1}
              strokeWidth={7}
              strokeLinecap="round"
            />
            {/* handle */}
            <Path
              d="M247 143L268 164"
              stroke="#0B0B0B"
              strokeOpacity={0.22}
              strokeWidth={6}
              strokeLinecap="round"
            />

            {/* lens shadow */}
            <Circle cx="232" cy="132" r="22" fill="#000" opacity={0.06} />
            {/* lens body */}
            <Circle
              cx="232"
              cy="128"
              r="22"
              fill="#fff"
              stroke="#0B0B0B"
              strokeOpacity={0.18}
              strokeWidth={3}
            />

            {/* magnified content */}
            <G clipPath={`url(#${ids.lensClip})`}>
              <Rect x="210" y="106" width="44" height="44" fill={accent} opacity={0.05} />
              <Path
                d="M216 124H252"
                stroke="#0B0B0B"
                strokeOpacity={0.18}
                strokeWidth={7}
                strokeLinecap="round"
              />
              <Path
                d="M216 136H244"
                stroke="#0B0B0B"
                strokeOpacity={0.14}
                strokeWidth={7}
                strokeLinecap="round"
              />
              <AnimatedRect
                x={sweepX as any}
                y="104"
                width="14"
                height="48"
                fill={accent}
                opacity={0.1}
              />
            </G>

            {/* accent highlight ring */}
            <AnimatedCircle
              cx="232"
              cy="128"
              r="22"
              fill="none"
              stroke={`url(#${ids.accentGlow})`}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray="40 120"
              strokeDashoffset={dashOffset as any}
            />

            {/* accent dot */}
            <AnimatedCircle
              cx="271"
              cy="167"
              r={dotR as any}
              fill={accent}
              opacity={dotOpacity as any}
            />
          </AnimatedG>
        </AnimatedG>
      </G>
    </Svg>
  );
}
