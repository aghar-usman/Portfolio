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
  const [replays, setReplays] = useState(0);

  useEffect(() => {
    const element = document.querySelector<HTMLCanvasElement>("#aukt-opener");
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || document.hidden) return;

    let seen = false;
    try { seen = Boolean(sessionStorage.getItem("aukt-swarm-intro")); } catch { /* Storage is optional. */ }
    if (replays === 0 && (seen || location.hash)) return;

    let frame = 0;
    let start = 0;
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (!width || !height) return;
    const compact = width <= 760;
    const dpr = Math.min(devicePixelRatio || 1, compact ? 1.35 : 2);
    element.width = Math.round(width * dpr);
    element.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mask = document.createElement("canvas");
    mask.width = Math.round(Math.min(275, width * (compact ? .73 : .63), height * .57));
    mask.height = Math.round(mask.width * .35);
    const stencil = mask.getContext("2d", { willReadFrequently: true });
    if (!stencil) return;
    stencil.font = `900 ${Math.floor(mask.width * .27)}px Arial`;
    stencil.textAlign = "center";
    stencil.textBaseline = "middle";
    stencil.fillText("AUKT.", mask.width / 2, mask.height * .56);
    const { data } = stencil.getImageData(0, 0, mask.width, mask.height);
    const spacing = Math.max(compact ? 3 : 2, Math.round(mask.width / 125));
    const shards: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < mask.height; y += spacing) {
      for (let x = 0; x < mask.width; x += spacing) {
        if (data[(y * mask.width + x) * 4 + 3] > 140) shards.push({ x, y });
      }
    }
    if (!shards.length) return;

    const cx = width / 2;
    const cy = height * (compact ? .45 : .5);
    const badgeSize = Math.min(260, width * (compact ? .69 : .6), height * .5);
    const badgeGradient = context.createLinearGradient(cx - badgeSize / 2, cy - badgeSize / 2, cx + badgeSize / 2, cy + badgeSize / 2);
    badgeGradient.addColorStop(0, "#a4d77b");
    badgeGradient.addColorStop(.27, "#41694b");
    badgeGradient.addColorStop(.7, "#203e2d");
    badgeGradient.addColorStop(1, "#79a862");
    const backdrop = context.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * .7);
    backdrop.addColorStop(0, "#213427");
    backdrop.addColorStop(1, "#0e1812");
    const pixels = shards.map((point, index) => {
      const seed = random(index + 2);
      const lane = (index % 3 - 1) * badgeSize * .19;
      const travel = (seed - .5) * badgeSize * 1.9;
      return {
        x: point.x + cx - mask.width / 2,
        y: point.y + cy - mask.height / 2,
        startX: random(index * 3 + 21) * width,
        startY: compact ? cy + (index % 2 ? -1 : 1) * (height * .2 + random(index + 31) * height * .28) : random(index * 5 + 31) * height,
        traceX: cx + travel,
        traceY: cy + lane + Math.abs(travel) * .23,
        delay: seed * 110,
        color: seed > .83 ? "#f5ffe2" : "#d3ef8d",
      };
    });

    function stop() {
      cancelAnimationFrame(frame);
      element?.removeAttribute("data-running");
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") stop();
    }
    function draw(time: number) {
      if (!element || !context) return;
      if (!start) {
        start = time;
        try { sessionStorage.setItem("aukt-swarm-intro", "1"); } catch { /* Storage is optional. */ }
      }
      const elapsed = time - start;
      const revealAt = compact ? 1070 : 1300;
      const revealDuration = compact ? 480 : 490;
      if (elapsed >= revealAt + revealDuration) { stop(); return; }

      context.clearRect(0, 0, width, height);
      context.save();
      const exit = ease((elapsed - revealAt) / revealDuration);
      const slant = compact ? 34 : 140;
      const edge = compact ? height + slant - (height + slant * 2) * exit : -70 + (width + 240) * exit;
      if (exit > 0) {
        context.beginPath();
        if (compact) {
          context.moveTo(0, 0);
          context.lineTo(width, 0);
          context.lineTo(width, edge - slant);
          context.lineTo(0, edge);
        } else {
          context.moveTo(edge, 0);
          context.lineTo(width, 0);
          context.lineTo(width, height);
          context.lineTo(edge - slant, height);
        }
        context.closePath();
        context.clip();
      }
      context.fillStyle = backdrop;
      context.fillRect(0, 0, width, height);

      context.fillStyle = "#a4d77b";
      context.globalAlpha = .14;
      for (let y = 13; y < height; y += 23) {
        for (let x = 13; x < width; x += 23) context.fillRect(x, y, 1.2, 1.2);
      }

      const stamp = ease((elapsed - 490) / 370);
      const size = badgeSize * (.8 + .2 * stamp);
      const left = cx - size / 2;
      const top = cy - size / 2;
      context.globalAlpha = stamp;
      context.beginPath();
      context.roundRect(left, top, size, size, size * .21);
      context.fillStyle = badgeGradient;
      context.fill();
      context.lineWidth = 1.5;
      context.strokeStyle = "#bedb9c";
      context.stroke();

      context.save();
      context.clip();
      const scan = ease((elapsed - 790) / 380);
      const light = context.createLinearGradient(left - size, 0, left + size * 2, size * .45);
      const middle = .05 + .9 * scan;
      light.addColorStop(Math.max(0, middle - .15), "#e7ffbe00");
      light.addColorStop(middle, "#e7ffbe60");
      light.addColorStop(Math.min(1, middle + .15), "#e7ffbe00");
      context.fillStyle = light;
      context.fillRect(left, top, size, size);
      context.restore();

      context.globalAlpha = 1;
      for (const pixel of pixels) {
        const arrive = ease((elapsed - pixel.delay) / 420);
        const resolve = ease((elapsed - 370 - pixel.delay) / 425);
        const x = pixel.startX + (pixel.traceX - pixel.startX) * arrive;
        const y = pixel.startY + (pixel.traceY - pixel.startY) * arrive;
        context.fillStyle = pixel.color;
        context.fillRect(Math.round(x + (pixel.x - x) * resolve), Math.round(y + (pixel.y - y) * resolve), spacing - 1, spacing - 1);
      }

      if (exit > 0 && exit < 1) {
        context.strokeStyle = "#d3ef8d";
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(compact ? 0 : edge + 1, compact ? edge - 1 : 0);
        context.lineTo(compact ? width : edge - slant + 1, compact ? edge - slant - 1 : height);
        context.stroke();
      }
      context.restore();
      frame = requestAnimationFrame(draw);
    }

    element.dataset.running = "";
    frame = requestAnimationFrame(draw);
    reduced.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    document.addEventListener("focusin", stop, { once: true });
    window.addEventListener("resize", stop, { once: true });
    document.addEventListener("pointerdown", stop, { passive: true, once: true });
    document.addEventListener("keydown", onKey);
    return () => {
      stop();
      reduced.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
      document.removeEventListener("focusin", stop);
      window.removeEventListener("resize", stop);
      document.removeEventListener("pointerdown", stop);
      document.removeEventListener("keydown", onKey);
    };
  }, [replays]);

  return <button type="button" className={s.replayIntro} onClick={() => setReplays(value => value + 1)}>Replay intro</button>;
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
    const stage = section.querySelector<HTMLElement>("[data-mobile-pixel-stage]");
    let pulse: { x: number; y: number; start: number } | null = null;
    let particles: Array<{ x: number; y: number; dx: number; dy: number; delay: number; tone: number; weight: number }> = [];
    let width = 0;
    let height = 0;
    let mobile = false;
    let light = "";
    let dense = "";

    function draw(time: number) {
      frame = 0;
      if (!context || !width || !height) return;
      const canAnimate = !reduced.matches && !paused && visible && !document.hidden;
      const animate = canAnimate && (!mobile || elapsed < 1250 || pulse !== null);
      if (pulse && time - pulse.start > 580) pulse = null;
      if (animate && last) elapsed += Math.min(time - last, 34);
      last = animate ? time : 0;
      phase.current = paused ? 1900 : elapsed;
      context.clearRect(0, 0, width, height);

      for (let tone = 0; tone < 2; tone++) {
        context.fillStyle = tone ? dense : light;
        for (const dot of particles) {
          if (dot.tone !== tone) continue;
          const flow = canAnimate ? 1 - ease((elapsed - dot.delay) / (mobile ? 660 : 970)) : 0;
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
          const ripple = pulse && canAnimate ? Math.max(0, 1 - Math.abs(Math.hypot(x - pulse.x, y - pulse.y) - (time - pulse.start) * .38) / 22) : 0;
          const signal = animate && !mobile && tone ? (x / width + y / height - elapsed * .00048) % 1 : 0;
          context.globalAlpha = Math.min(1, dot.weight * (signal > .03 && signal < .075 ? .55 : 1) + ripple * .48);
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
      const heroBounds = section?.getBoundingClientRect();
      mobile = (heroBounds?.width ?? 0) <= 760;
      if (mobile && heroBounds && stage) {
        const art = stage.getBoundingClientRect();
        section?.style.setProperty("--mobile-field-top", `${art.top - heroBounds.top}px`);
        section?.style.setProperty("--mobile-field-height", `${art.height}px`);
      }
      const bounds = element.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const scale = Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.75);
      element.width = Math.round(width * scale);
      element.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const styles = getComputedStyle(element);
      light = styles.getPropertyValue("--pixel-faint").trim();
      dense = styles.getPropertyValue("--pixel-strong").trim();
      particles = [];
      const step = mobile ? 7 : 6;
      const artwork = mobile ? width * .8 : Math.min(width * .58, height * 1.14);
      const left = mobile ? width * .16 : width - artwork * .92;
      const top = mobile ? -height * .05 : height * .015;

      for (let y = step; y < height; y += step) {
        for (let x = step; x < width; x += step) {
          const u = (x - left) / artwork;
          const v = (y - top) / (mobile ? height * .91 : artwork);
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
            delay: seed * (mobile ? 280 : 520),
            tone: branch ? 1 : 0,
            weight: branch ? fade * (mobile ? .82 : .92) : .55,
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
    const tap = (event: PointerEvent) => {
      if (!mobile || event.pointerType !== "touch" || reduced.matches || paused || (event.target as Element).closest("a, button")) return;
      const box = element.getBoundingClientRect();
      const x = event.clientX - box.left, y = event.clientY - box.top;
      if (x < 0 || y < 0 || x > box.width || y > box.height) return;
      pulse = { x, y, start: performance.now() };
      refresh();
    };
    const dimensions = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const theme = new MutationObserver(resize);
    dimensions.observe(section);
    if (stage) dimensions.observe(stage);
    intersection.observe(element);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    section.addEventListener("pointerup", tap, { passive: true });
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
      section.removeEventListener("pointerup", tap);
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
