"use client";

import { useEffect, useState } from "react";
import ReactConfetti from "react-confetti";

export default function ConfettiCelebration() {
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  useEffect(() => {
    function updateViewport() {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    updateViewport();
    window.addEventListener("resize", updateViewport);

    return () => {
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  if (viewport.width === 0 || viewport.height === 0) {
    return null;
  }

  return (
    <ReactConfetti
      width={viewport.width}
      height={viewport.height}
      recycle={false}
      numberOfPieces={300}
      style={{ position: "fixed" }}
    />
  );
}
