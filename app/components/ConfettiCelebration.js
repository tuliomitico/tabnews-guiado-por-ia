"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

const CONFETTI_STYLE = { position: "fixed" };
const IDLE_TIMEOUT_MS = 300;

export default function ConfettiCelebration() {
  const [viewport, setViewport] = useState(null);
  const [isDone, setIsDone] = useState(false);

  const handleComplete = useCallback(() => {
    setIsDone(true);
  }, []);

  useEffect(() => {
    if (isDone) {
      return;
    }

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    if (reducedMotionQuery.matches) {
      return;
    }

    let rafId = null;

    function updateViewport() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      setViewport((current) =>
        current && current.width === width && current.height === height
          ? current
          : { width, height },
      );
    }

    function handleResize() {
      if (rafId !== null) {
        return;
      }

      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateViewport();
      });
    }

    function handleMotionChange(event) {
      if (event.matches) {
        setIsDone(true);
      }
    }

    function startConfetti() {
      updateViewport();
      window.addEventListener("resize", handleResize, { passive: true });
    }

    const hasIdleCallback = typeof window.requestIdleCallback === "function";
    const idleId = hasIdleCallback
      ? window.requestIdleCallback(startConfetti, { timeout: IDLE_TIMEOUT_MS })
      : window.setTimeout(startConfetti, 1);

    reducedMotionQuery.addEventListener("change", handleMotionChange);

    return () => {
      if (hasIdleCallback) {
        window.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }

      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }

      window.removeEventListener("resize", handleResize);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [isDone]);

  if (isDone || !viewport || viewport.width === 0 || viewport.height === 0) {
    return null;
  }

  return (
    <ReactConfetti
      width={viewport.width}
      height={viewport.height}
      recycle={false}
      numberOfPieces={300}
      style={CONFETTI_STYLE}
      onConfettiComplete={handleComplete}
    />
  );
}
