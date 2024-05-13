import { useState, useEffect } from 'react';

interface StopwatchHook {
  seconds: number;
  start: () => void;
  stop: () => void;
  reset: () => void;
  isActive: boolean;
}

export function useStopwatch(): StopwatchHook {
  const [seconds, setSeconds] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds(prevSeconds => prevSeconds + 1);
      }, 1000);
    } else {
      //@ts-ignore
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive]);

  const start = () => {
    setIsActive(true);
  };

  const stop = () => {
    setIsActive(false);
  };

  const reset = () => {
    setSeconds(0);
    if (isActive) setIsActive(false);
  };

  return { seconds, start, stop, reset, isActive };
}
