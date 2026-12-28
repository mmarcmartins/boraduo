import { useState, useEffect, useCallback, useRef } from "react";

export interface RedirectCountdownProps {
  from?: number;
  to?: number;
  duration?: number;
  className?: string;
  redirectTo: string;
  separator?: string;
  onRedirect?: (url: string) => void;
}

export function RedirectCountdown({
  from = 5,
  to = 0,
  duration = 2,
  className = "",
  redirectTo,
  separator = "",
  onRedirect,
}: RedirectCountdownProps) {
  const [count, setCount] = useState(from);
  const hasRedirected = useRef(false);

  const handleRedirect = useCallback(() => {
    if (hasRedirected.current) return;
    hasRedirected.current = true;
    if (onRedirect) {
      onRedirect(redirectTo);
      return;
    }
    window.location.href = redirectTo;
  }, [onRedirect, redirectTo]);

  const formatNumber = (num: number): string => {
    if (!separator) return num.toString();

    return new Intl.NumberFormat("en-US", {
      useGrouping: !!separator,
    })
      .format(num)
      .replace(/,/g, separator);
  };

  // eslint-disable-next-line no-restricted-syntax -- drive countdown interval timer
  useEffect(() => {
    if (count === to) {
      const redirectTimer = setTimeout(handleRedirect, 500);
      return () => clearTimeout(redirectTimer);
    }

    const steps = Math.abs(from - to);
    const intervalTime = (duration * 1000) / steps;

    const timer = setInterval(() => {
      setCount((prevCount) => {
        const nextCount = from > to ? prevCount - 1 : prevCount + 1;

        if (nextCount === to) {
          clearInterval(timer);
        }

        return nextCount;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [count, from, to, duration, handleRedirect]);

  return <span className={className}>{formatNumber(count)}</span>;
}
