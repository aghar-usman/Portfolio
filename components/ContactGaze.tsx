"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./EducationContact.module.css";

const poses = ["left", "right", "up", "up-left", "up-right", "down", "down-left", "down-right"] as const;
type Pose = (typeof poses)[number] | "center";

export default function ContactGaze({ children }: { children: ReactNode }) {
  const portrait = useRef<HTMLDivElement>(null);
  const blinkTimer = useRef(0);
  const [blinking, setBlinking] = useState(false);
  const [pose, setPose] = useState<Pose>("center");

  useEffect(() => {
    const element = portrait.current;
    if (!element) return;
    const motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let active: Pose = "center";
    let target: Pose = "center";
    let timer = 0;
    let touchReset = 0;
    const touchMotion = matchMedia("(prefers-reduced-motion: no-preference)");
    const contact = element.closest("section");

    function select(next: Pose, immediate = false) {
      if (target === next) return;
      target = next;
      window.clearTimeout(timer);
      const commit = () => {
        active = next;
        setPose(next);
      };
      if (immediate) commit();
      else timer = window.setTimeout(commit, 95);
    }

    function follow(event: PointerEvent) {
      if (!element) return;
      const touch = event.pointerType === "touch";
      if (touch) {
        if (!touchMotion.matches || !event.isPrimary || !(event.target instanceof Element)) return;
        const target = event.type === "pointerup" ? contact : element;
        if (!target?.contains(event.target)) return;
      } else if (!motion.matches || event.pointerType !== "mouse") return;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .375;
      const threshold = active === "center" ? .13 : .095;
      const horizontal = x < -threshold ? "left" : x > threshold ? "right" : "center";
      const vertical = y < 0 ? "up" : "down";
      const hasVerticalPose = active === vertical || active.startsWith(vertical + "-");
      const verticalDistance = Math.abs(y);
      let next: Pose = horizontal;

      if (verticalDistance > (hasVerticalPose ? .075 : .11)) {
        // Cap the vertical offset so distant pointer movement still reads as diagonal.
        const reach = Math.min(verticalDistance, .48);
        const sideways = Math.abs(x);
        const diagonalThreshold = active === vertical ? .18 : .135;
        if (sideways < diagonalThreshold) next = vertical;
        else if (sideways < reach * (hasVerticalPose ? 2.05 : 1.7)) {
          next = x < 0 ? `${vertical}-left` : `${vertical}-right`;
        }
      }
      select(next, touch);
      window.clearTimeout(touchReset);
      if (touch && event.type === "pointerup") touchReset = window.setTimeout(reset, 780);
    }

    const reset = () => select("center");
    window.addEventListener("pointerdown", follow, { passive: true });
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerup", follow, { passive: true });
    element.addEventListener("pointercancel", reset, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    motion.addEventListener("change", reset);
    touchMotion.addEventListener("change", reset);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(blinkTimer.current);
      window.clearTimeout(touchReset);
      window.removeEventListener("pointerdown", follow);
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerup", follow);
      element.removeEventListener("pointercancel", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      motion.removeEventListener("change", reset);
      touchMotion.removeEventListener("change", reset);
    };
  }, []);

  function blink() {
    window.clearTimeout(blinkTimer.current);
    setBlinking(true);
    blinkTimer.current = window.setTimeout(() => setBlinking(false), 115);
  }

  return (
    <div ref={portrait} className={s.contactPortrait} data-gaze={pose} data-blinking={blinking}>
      {children}
      <div className={s.gazeLayer} aria-hidden="true">
        {poses.map(direction => <span key={direction} data-pose={direction} />)}
        <span className={s.blinkFrame} />
      </div>
      <button className={s.blinkTrigger} type="button" aria-label="Make the portrait blink" onClick={blink} />
    </div>
  );
}
