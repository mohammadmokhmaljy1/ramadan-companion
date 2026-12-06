import { useEffect, useState } from 'react';

interface CountdownTime {
  hours: number;
  minutes: number;
  seconds: number;
  isDone: boolean;
}

function getTimeRemaining(targetIso: string): CountdownTime {
  const targetTime = new Date(targetIso).getTime();

  if (!Number.isFinite(targetTime)) {
    return {
      hours: 0,
      minutes: 0,
      seconds: 0,
      isDone: false,
    };
  }

  const remainingMilliseconds = Math.max(0, targetTime - Date.now());

  const totalSeconds = Math.floor(remainingMilliseconds / 1000);

  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    isDone: remainingMilliseconds <= 0,
  };
}

export function useCountdown(targetIso: string): CountdownTime {
  const [countdown, setCountdown] = useState(() => getTimeRemaining(targetIso));

  useEffect(() => {
    const updateCountdown = () => {
      setCountdown(getTimeRemaining(targetIso));
    };

    updateCountdown();

    const intervalId = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(intervalId);
  }, [targetIso]);

  return countdown;
}
