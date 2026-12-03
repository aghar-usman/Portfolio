"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export default function SmoothScroll() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    function update() {
      lenis?.destroy();
      lenis = motion.matches ? undefined : new Lenis({ autoRaf: true, smoothWheel: true, syncTouch: false });
    }

    update();
    motion.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      lenis?.destroy();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let hide: ReturnType<typeof setTimeout>;
    root.dataset.auktScrollbar = "idle";

    const reveal = () => {
      if (root.dataset.auktScrollbar !== "visible") root.dataset.auktScrollbar = "visible";
      clearTimeout(hide);
      hide = setTimeout(() => { root.dataset.auktScrollbar = "idle"; }, 780);
    };

    window.addEventListener("pointermove", reveal, { passive: true });
    window.addEventListener("scroll", reveal, { passive: true });
    return () => {
      clearTimeout(hide);
      window.removeEventListener("pointermove", reveal);
      window.removeEventListener("scroll", reveal);
      delete root.dataset.auktScrollbar;
    };
  }, []);

  return null;
}
