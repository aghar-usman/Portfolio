"use client";

import { useEffect, useRef } from "react";

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export default function ScrambleText({ children = "Explore", reveal = false }: {
  children?: string;
  reveal?: boolean;
}) {
  const visual = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  function play() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame.current);
    let start = 0;
    let lastTick = -1;
    const update = (time: number) => {
      if (!visual.current) return;
      if (!start) start = time;
      const elapsed = time - start;
      const tick = Math.floor(elapsed / 46);
      if (tick !== lastTick) {
        lastTick = tick;
        const resolved = Math.floor(children.length * Math.min(1, elapsed / 290));
        visual.current.textContent = Array.from(children, (letter, index) =>
          index < resolved || letter === " " ? letter : glyphs[(tick * 7 + index * 11) % glyphs.length],
        ).join("");
      }
      if (elapsed < 290) frame.current = requestAnimationFrame(update);
      else visual.current.textContent = children;
    };
    frame.current = requestAnimationFrame(update);
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), [children]);

  return <span style={{ display: "inline-grid", whiteSpace: "nowrap" }}
    onPointerEnter={event => { if (event.pointerType === "mouse") play(); }}
    ref={node => {
      if (!reveal || !node) return;
      const animation = requestAnimationFrame(play);
      return () => cancelAnimationFrame(animation);
    }}>
    <span style={{ gridArea: "1 / 1", opacity: 0 }}>{children}</span>
    <span aria-hidden="true" ref={visual} style={{ gridArea: "1 / 1", width: 0 }}>{children}</span>
  </span>;
}
