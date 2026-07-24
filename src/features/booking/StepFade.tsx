import React, { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface Props {
  children: React.ReactNode;
  stepKey: number;
  direction: 'forward' | 'back';
}

/** Transición propia entre pasos: entra con fundido + leve deslizamiento direccional. */
export function StepFade({ children, stepKey, direction }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey]);

  const style = useAnimatedStyle(() => {
    const startX = direction === 'forward' ? 18 : -18;
    return {
      opacity: progress.value,
      transform: [{ translateX: (1 - progress.value) * startX }],
    };
  });

  return <Animated.View style={style}>{children}</Animated.View>;
}
