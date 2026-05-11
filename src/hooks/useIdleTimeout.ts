import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Hook to track user inactivity.
 * @param onIdle Callback fired when the user becomes idle.
 * @param idleTimeInMinutes Number of minutes before the user is considered idle.
 */
export function useIdleTimeout(onIdle: () => void, idleTimeInMinutes: number = 30) {
  const [isIdle, setIsIdle] = useState(false);
  const idleTimeout = idleTimeInMinutes * 60 * 1000;
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleIdle = useCallback(() => {
    setIsIdle(true);
    onIdle();
  }, [onIdle]);

  const resetTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    // Only reset if we were previously idle, or just keep it running
    setIsIdle(false);
    idleTimerRef.current = setTimeout(handleIdle, idleTimeout);
  }, [handleIdle, idleTimeout]);

  useEffect(() => {
    // Define the events that represent user activity
    const activityEvents = [
      "mousemove",
      "keydown",
      "wheel",
      "DOMMouseScroll",
      "mouseWheel",
      "mousedown",
      "touchstart",
      "touchmove",
      "MSPointerDown",
      "MSPointerMove",
      "click"
    ];

    // Initial setup
    resetTimer();

    // Attach listeners
    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, resetTimer, { passive: true });
    });

    // Cleanup
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, resetTimer);
      });
    };
  }, [resetTimer]);

  return { isIdle, resetTimer };
}
