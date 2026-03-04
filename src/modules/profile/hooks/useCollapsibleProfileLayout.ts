import { useCallback, useRef, useState } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue, withTiming } from 'react-native-reanimated';

type UseCollapsibleProfileLayoutOptions = {
  collapseDistance: number;
  transitionDuration?: number;
};

const GESTURE_ACTIVATION_OFFSET = 12;
const GESTURE_FAIL_OFFSET_X = 24;
const SNAP_THRESHOLD_RATIO = 0.35;
const VELOCITY_THRESHOLD = 600;

const clampOffset = (value: number, collapseDistance: number) => {
  'worklet';

  return Math.min(Math.max(value, 0), collapseDistance);
};

export const useCollapsibleProfileLayout = ({
  collapseDistance,
  transitionDuration = 220,
}: UseCollapsibleProfileLayoutOptions) => {
  const activeY = useSharedValue(0);
  const gestureStartOffset = useSharedValue(0);
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
  const isHeaderCollapsedRef = useRef(false);
  const [isInnerAtTop, setIsInnerAtTop] = useState(true);
  const isInnerAtTopRef = useRef(true);

  const setHeaderCollapsedState = useCallback((nextValue: boolean) => {
    if (isHeaderCollapsedRef.current === nextValue) {
      return;
    }

    isHeaderCollapsedRef.current = nextValue;
    setIsHeaderCollapsed(nextValue);
  }, []);

  const setInnerAtTopState = useCallback((nextValue: boolean) => {
    if (isInnerAtTopRef.current === nextValue) {
      return;
    }

    isInnerAtTopRef.current = nextValue;
    setIsInnerAtTop(nextValue);
  }, []);

  const expandHeader = useCallback(() => {
    setHeaderCollapsedState(false);
    activeY.value = withTiming(0, { duration: transitionDuration });
  }, [activeY, setHeaderCollapsedState, transitionDuration]);

  const resetLayout = useCallback(() => {
    setHeaderCollapsedState(false);
    setInnerAtTopState(true);
    activeY.value = 0;
  }, [activeY, setHeaderCollapsedState, setInnerAtTopState]);

  const requestHeaderExpand = useCallback(() => {
    if (isHeaderCollapsedRef.current && !isInnerAtTopRef.current) {
      return;
    }

    expandHeader();
  }, [expandHeader]);

  const swipeUpToCollapseGesture = Gesture.Pan()
    .enabled(!isHeaderCollapsed)
    .activeOffsetY([-GESTURE_ACTIVATION_OFFSET, 9999])
    .failOffsetX([-GESTURE_FAIL_OFFSET_X, GESTURE_FAIL_OFFSET_X])
    .onBegin(() => {
      gestureStartOffset.value = activeY.value;
    })
    .onUpdate(event => {
      const nextOffset = clampOffset(
        gestureStartOffset.value - event.translationY,
        collapseDistance
      );

      activeY.value = nextOffset;
    })
    .onEnd(event => {
      const nextOffset = clampOffset(
        gestureStartOffset.value - event.translationY,
        collapseDistance
      );
      const shouldCollapse =
        nextOffset >= collapseDistance * SNAP_THRESHOLD_RATIO || event.velocityY <= -VELOCITY_THRESHOLD;

      if (shouldCollapse) {
        activeY.value = withTiming(
          collapseDistance,
          { duration: transitionDuration },
          finished => {
            if (finished) {
              runOnJS(setHeaderCollapsedState)(true);
            }
          }
        );
        return;
      }

      activeY.value = withTiming(0, { duration: transitionDuration });
    });

  const swipeDownToExpandGesture = Gesture.Pan()
    .enabled(isHeaderCollapsed && isInnerAtTop)
    .activeOffsetY([-9999, GESTURE_ACTIVATION_OFFSET])
    .failOffsetX([-GESTURE_FAIL_OFFSET_X, GESTURE_FAIL_OFFSET_X])
    .onBegin(() => {
      gestureStartOffset.value = activeY.value;
    })
    .onUpdate(event => {
      const nextOffset = clampOffset(
        gestureStartOffset.value - event.translationY,
        collapseDistance
      );

      activeY.value = nextOffset;
    })
    .onEnd(event => {
      const nextOffset = clampOffset(
        gestureStartOffset.value - event.translationY,
        collapseDistance
      );
      const shouldExpand =
        nextOffset <= collapseDistance * (1 - SNAP_THRESHOLD_RATIO) ||
        event.velocityY >= VELOCITY_THRESHOLD;

      if (shouldExpand) {
        runOnJS(setHeaderCollapsedState)(false);
        activeY.value = withTiming(0, { duration: transitionDuration });
        return;
      }

      activeY.value = withTiming(collapseDistance, { duration: transitionDuration });
    });

  const contentGesture = Gesture.Simultaneous(
    swipeUpToCollapseGesture,
    swipeDownToExpandGesture
  );

  return {
    activeY,
    contentGesture,
    isHeaderCollapsed,
    requestHeaderExpand,
    resetLayout,
    setInnerAtTopState,
  };
};
