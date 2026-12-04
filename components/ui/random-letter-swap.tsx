"use client";

import { useEffect, useRef } from "react";

export function RandomLetterSwap({ label, reveal = false, staggerDuration = .025 }: {
  label: string;
  reveal?: boolean;
  staggerDuration?: number;
}) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const link = element.closest("a");
    const letters = element.querySelectorAll<HTMLElement>("[data-swap-letter]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let animations: Animation[] = [];

    function reset() {
      animations.forEach(animation => animation.cancel());
      animations = [];
    }

    function play() {
      reset();
      if (reduced.matches) return;
      animations = Array.from(letters, (letter, index) => letter.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(-50%)" }],
        { duration: 340, delay: index * staggerDuration * 1000, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" },
      ));
    }

    function hover(event: PointerEvent) {
      if (event.pointerType === "mouse") play();
    }

    if (reveal) play();
    link?.addEventListener("pointerenter", hover);
    link?.addEventListener("focus", play);
    reduced.addEventListener("change", reset);
    return () => {
      reset();
      link?.removeEventListener("pointerenter", hover);
      link?.removeEventListener("focus", play);
      reduced.removeEventListener("change", reset);
    };
  }, [label, reveal, staggerDuration]);

  return <span ref={root}>
    <span className="sr-only">{label}</span>
    <span aria-hidden="true" style={{ whiteSpace: "pre" }}>
      {Array.from(label, (letter, index) => (
        <span key={index} style={{ display: "inline-block", height: "1.28em", lineHeight: "1.28", overflow: "hidden", verticalAlign: "bottom" }}>
          <span data-swap-letter style={{ display: "block" }}>
            <span style={{ display: "block" }}>{letter}</span>
            <span style={{ display: "block" }}>{letter}</span>
          </span>
        </span>
      ))}
    </span>
  </span>;
}
