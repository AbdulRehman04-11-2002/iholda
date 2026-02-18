import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { text } from '../../../theme/text';
import Screen from '../../../components/Screen';

const GoLiveCountDown = ({ navigation, route }: any) => {
  const { sellLive = false, menuID = null } = route?.params || {};

  const countdownValues = useMemo(() => [3, 2, 1], []);
  const [index, setIndex] = useState(0);

  // Anim values
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.6)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  const [dots1, dots2, dots3] = [
    useRef(new Animated.Value(0.2)).current,
    useRef(new Animated.Value(0.2)).current,
    useRef(new Animated.Value(0.2)).current,
  ];

  const navigateNext = () => {
    if (sellLive) {
      navigation.navigate('UnifiedLiveScreen', {
        mode: 'sell',
        menuID,
        source: 'countdown',
      });
    } else {
      navigation.navigate('UnifiedLiveScreen', {
        mode: 'casual',
        mainHost: true,
        source: 'countdown',
      });
    }
  };

  const playTick = () => {
    scale.setValue(0.6);
    opacity.setValue(0);
    ringScale.setValue(0.6);
    ringOpacity.setValue(0);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(ringOpacity, {
          toValue: 0.35,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 780,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(ringScale, {
        toValue: 1.8,
        duration: 900,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    // reset index to start from 3 whenever screen opens
    setIndex(0);
    playTick();

    // Progress: 0..1 over 3 seconds
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: countdownValues.length * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    // Dots animation
    const dotAnim = (v: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(v, { toValue: 1, duration: 250, useNativeDriver: true }),
          Animated.timing(v, { toValue: 0.2, duration: 250, useNativeDriver: true }),
          Animated.delay(250),
        ])
      );

    const d1 = dotAnim(dots1, 0);
    const d2 = dotAnim(dots2, 120);
    const d3 = dotAnim(dots3, 240);
    d1.start();
    d2.start();
    d3.start();

    const interval = setInterval(() => {
      setIndex(prev => {
        const next = prev + 1;

        if (next >= countdownValues.length) {
          clearInterval(interval);
          d1.stop();
          d2.stop();
          d3.stop();
          navigateNext();
          return prev; // keep last value on screen
        }

        playTick();
        return next;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      d1.stop();
      d2.stop();
      d3.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellLive, menuID]);

  const currentValue = countdownValues[index];

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Screen statusBarStyle="dark-content" background="black">
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Text className={`${text({ type: 'm18' })} text-white text-center`}>Going Live</Text>
        </View>

        <View style={styles.center}>
          <Animated.View
            style={[styles.ring, { transform: [{ scale: ringScale }], opacity: ringOpacity }]}
          />

          <View style={styles.circle}>
            <Animated.Text style={[styles.countText, { transform: [{ scale }], opacity }]}>
              {currentValue}
            </Animated.Text>
          </View>

          <View style={{ height: 18 }} />

          <View style={styles.subRow}>
            <Text style={styles.subText}>Preparing your Live</Text>
            <Animated.Text style={[styles.dot, { opacity: dots1 }]}>.</Animated.Text>
            <Animated.Text style={[styles.dot, { opacity: dots2 }]}>.</Animated.Text>
            <Animated.Text style={[styles.dot, { opacity: dots3 }]}>.</Animated.Text>
          </View>

          <View style={{ height: 18 }} />

          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>

          {sellLive && <Text style={styles.metaText}>Menu: {menuID ?? '—'}</Text>}
        </View>
      </View>
    </Screen>
  );
};

export default GoLiveCountDown;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  topBar: { paddingTop: 16, paddingHorizontal: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },

  ring: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#FFE600',
  },
  circle: {
    width: 190,
    height: 190,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#FFFFFF33',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B0B0B',
  },

  countText: { fontSize: 92, fontWeight: '800', color: '#FFE600', letterSpacing: 1 },

  subRow: { flexDirection: 'row', alignItems: 'center' },
  subText: { fontSize: 16, color: '#fff', opacity: 0.9 },
  dot: { fontSize: 18, color: '#fff', marginLeft: 2 },

  progressTrack: {
    width: '78%',
    height: 6,
    borderRadius: 99,
    backgroundColor: '#FFFFFF22',
    overflow: 'hidden',
  },
  progressFill: { height: 6, borderRadius: 99, backgroundColor: '#FFE600' },

  metaText: { marginTop: 14, fontSize: 12, color: '#FFFFFF99' },
});
