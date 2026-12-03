"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import s from "./PortfolioEdition.module.css";

function random(index: number) {
  const value = Math.sin(index * 78.233 + 19.19) * 43758.5453;
  return value - Math.floor(value);
}

function ease(value: number) {
  const progress = Math.max(0, Math.min(1, value));
  return progress * progress * (3 - 2 * progress);
}

export function PixelOpener() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [replays, setReplays] = useState(0);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || document.hidden) return;

    let seen = false;
    try { seen = Boolean(sessionStorage.getItem("aukt-swarm-intro")); } catch { /* Storage is optional. */ }
    if (seen && replays === 0) return;

    let frame = 0;
    let start = 0;
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    element.width = Math.round(width * dpr);
    element.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mask = document.createElement("canvas");
    mask.width = Math.min(620, width * .86);
    mask.height = Math.round(mask.width * .35);
    const stencil = mask.getContext("2d", { willReadFrequently: true });
    if (!stencil) return;
    stencil.font = `900 ${Math.floor(mask.width * .30)}px Arial`;
    stencil.textAlign = "center";
    stencil.textBaseline = "middle";
    stencil.fillText("AUKT.", mask.width / 2, mask.height * .56);
    const { data } = stencil.getImageData(0, 0, mask.width, mask.height);
    const spacing = Math.max(3, Math.round(mask.width / 115));
    const shards: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < mask.height; y += spacing) {
      for (let x = 0; x < mask.width; x += spacing) {
        if (data[(y * mask.width + x) * 4 + 3] > 140) shards.push({ x, y });
      }
    }
    if (!shards.length) return;

    function stop() {
      cancelAnimationFrame(frame);
      element?.removeAttribute("data-running");
    }
    function draw(time: number) {
      if (!element || !context) return;
      start ||= time;
      const elapsed = time - start;
      if (elapsed >= 1460) { stop(); return; }
      const fade = 1 - ease((elapsed - 1130) / 330);
      context.globalAlpha = 1;
      context.clearRect(0, 0, width, height);
      context.fillStyle = `rgb(20 39 29 / ${fade})`;
      context.fillRect(0, 0, width, height);
      context.globalAlpha = fade;
      const radius = Math.min(width, height) * .19;
      const cx = width / 2;
      const cy = height / 2;
      shards.forEach((point, index) => {
        const seed = random(index + 2);
        const track = (index % 3 - 1) * radius * .39;
        const travel = (seed - .5) * radius * 4;
        const arrive = ease((elapsed - seed * 110) / 450);
        const resolve = ease((elapsed - 370 - seed * 170) / 470);
        const scatterX = random(index * 3 + 21) * width;
        const scatterY = random(index * 5 + 31) * height;
        const x = scatterX + (cx + travel - scatterX) * arrive;
        const y = scatterY + (cy + (track + Math.abs(travel) * .29) - scatterY) * arrive;
        const targetX = cx - mask.width / 2 + point.x;
        const targetY = cy - mask.height / 2 + point.y;
        context.fillStyle = seed > .87 ? "#f1f7e1" : "#c7eb82";
        context.fillRect(Math.round(x + (targetX - x) * resolve), Math.round(y + (targetY - y) * resolve), spacing - 1, spacing - 1);
      });
      frame = requestAnimationFrame(draw);
    }

    try { sessionStorage.setItem("aukt-swarm-intro", "1"); } catch { /* Storage is optional. */ }
    element.dataset.running = "";
    frame = requestAnimationFrame(draw);
    reduced.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    document.addEventListener("focusin", stop, { once: true });
    window.addEventListener("resize", stop, { once: true });
    return () => {
      stop();
      reduced.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
      document.removeEventListener("focusin", stop);
      window.removeEventListener("resize", stop);
    };
  }, [replays]);

  return <><canvas ref={canvas} className={s.pixelIntro} aria-hidden="true" /><button type="button" className={s.replayIntro} onClick={() => setReplays(value => value + 1)}>Replay intro</button></>;
}

export function PixelField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    const section = element?.parentElement;
    const context = element?.getContext("2d");
    if (!element || !section || !context) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let elapsed = phase.current;
    let visible = true;
    let pointer: { x: number; y: number } | null = null;
    let particles: Array<{ x: number; y: number; dx: number; dy: number; delay: number; tone: number; weight: number }> = [];
    let width = 0;
    let height = 0;
    let mobile = false;
    let light = "";
    let dense = "";

    function draw(time: number) {
      frame = 0;
      if (!context || !width || !height) return;
      const animate = !reduced.matches && !paused && visible && !document.hidden;
      if (animate && last) elapsed += Math.min(time - last, 34);
      last = animate ? time : 0;
      phase.current = paused ? 1900 : elapsed;
      context.clearRect(0, 0, width, height);

      for (let tone = 0; tone < 2; tone++) {
        context.fillStyle = tone ? dense : light;
        for (const dot of particles) {
          if (dot.tone !== tone) continue;
          const flow = animate ? 1 - ease((elapsed - dot.delay) / 970) : 0;
          let x = dot.x + dot.dx * flow;
          let y = dot.y + dot.dy * flow;
          if (animate && pointer) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 94 && distance > 0) {
              const push = 17 * (1 - distance / 94) ** 2;
              x += dx / distance * push;
              y += dy / distance * push;
            }
          }
          const signal = animate && tone ? (x / width + y / height - elapsed * .00048) % 1 : 0;
          context.globalAlpha = dot.weight * (signal > .03 && signal < .075 ? .55 : 1);
          const size = tone ? (mobile ? 1.8 : 2.15) : 1.45;
          context.fillRect(Math.round(x), Math.round(y), size, size);
        }
      }
      context.globalAlpha = 1;
      if (animate) frame = requestAnimationFrame(draw);
    }

    const refresh = () => {
      if (frame) cancelAnimationFrame(frame);
      last = 0;
      draw(performance.now());
    };

    function resize() {
      if (!element || !context) return;
      const bounds = element.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      mobile = width < 761;
      const scale = Math.min(devicePixelRatio || 1, 1.75);
      element.width = Math.round(width * scale);
      element.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const styles = getComputedStyle(element);
      light = styles.getPropertyValue("--pixel-faint").trim();
      dense = styles.getPropertyValue("--pixel-strong").trim();
      particles = [];
      const step = mobile ? 7 : 6;
      const artwork = Math.min(width * (mobile ? .92 : .58), height * (mobile ? .56 : 1.14));
      const left = width - artwork * .92;
      const top = height * (mobile ? .27 : .015);

      for (let y = step; y < height; y += step) {
        for (let x = step; x < width; x += step) {
          const u = (x - left) / artwork;
          const v = (y - top) / artwork;
          const branch = u >= -.05 && u <= 1.12 && [0, 1, 2].some(index => {
            const lane = .28 + index * .184;
            const bend = Math.max(0, Math.min(.28, (u - .24 - index * .06) * .67));
            return Math.abs(v - (lane + bend - .24 * u)) < .058 * (1 + .12 * u);
          });
          const background = x % (step * 4) === step && y % (step * 4) === step;
          if (!branch && !background) continue;
          const seed = random(x * 3 + y * 11);
          const fade = Math.max(.2, Math.min(1, (u + .07) * 6));
          particles.push({
            x, y,
            dx: (seed - .5) * width * .62,
            dy: (random(x + y * 7) - .5) * height * .63,
            delay: seed * 520,
            tone: branch ? 1 : 0,
            weight: branch ? fade * (mobile ? .25 : .92) : .55,
          });
        }
      }
      refresh();
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = element.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    };
    const leave = () => { pointer = null; };
    const dimensions = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const theme = new MutationObserver(resize);
    dimensions.observe(element);
    intersection.observe(element);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      dimensions.disconnect();
      intersection.disconnect();
      theme.disconnect();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [paused]);

  return <>
    <canvas className={s.pixelField} ref={canvas} aria-hidden="true" />
    <button className={s.fieldToggle} type="button" onClick={() => setPaused(value => !value)}
      aria-label={paused ? "Resume pixel animation" : "Pause pixel animation"}>
      {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
    </button>
  </>;
}
