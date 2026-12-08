"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { auktLayers, auktLetters, auktPeriod } from "@/data/auktMark";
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
    if (!replays) return;
    const element = document.querySelector<HTMLCanvasElement>("#aukt-opener");
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || document.hidden) return;

    let frame = 0;
    let start = 0;
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (!width || !height) return;
    const compact = width <= 760 || (height <= 500 && width > height);
    const dpr = Math.min(devicePixelRatio || 1, compact ? 1.35 : 2);
    element.width = Math.round(width * dpr);
    element.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const theme = getComputedStyle(element);
    const paper = theme.getPropertyValue("--canvas").trim() || "#16251e";
    const ink = theme.getPropertyValue("--text").trim() || "#eef1e8";
    const lime = theme.getPropertyValue("--accent").trim() || "#a4d77b";
    const cx = width / 2;
    const cy = height * (compact ? .5 : .46);
    const size = compact
      ? Math.min(width - 40, width * .88, height * .68, 420)
      : Math.min(width * .77, height * .61, 390);
    const cells = Math.min(compact ? 80 : 112, Math.max(48, Math.round(size / 3.4)));
    const pitch = size / cells;
    const lockupScale = Math.min(width - 42, compact ? size * 1.1 : 450) / 410;
    const layerPaths = auktLayers.map(path => new Path2D(path));
    const letterPaths = auktLetters.map(path => new Path2D(path));
    const periodPath = new Path2D(auktPeriod);
    const brandAccent = document.documentElement.dataset.theme === "night"
      ? theme.getPropertyValue("--aukt-lime").trim() || lime : lime;
    const sample = document.createElement("canvas");
    sample.width = sample.height = cells;
    const sampler = sample.getContext("2d", { willReadFrequently: true });
    if (!sampler) return;
    const photo = new Image();
    let cancelled = false;
    const portrait: Array<{ x: number; y: number; tone: number; delay: number; driftX: number; driftY: number }> = [];
    const ordered = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const halo = context.createRadialGradient(cx, cy, size * .12, cx, cy, Math.max(width, height) * .7);
    halo.addColorStop(0, "transparent");
    halo.addColorStop(1, "rgba(0, 0, 0, .24)");

    function stop() {
      cancelled = true;
      cancelAnimationFrame(frame);
      element?.removeAttribute("data-running");
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") stop();
    }
    function draw(time: number) {
      if (!element || !context || cancelled) return;
      if (!start) start = time;
      const elapsed = time - start;
      if (elapsed >= 5350) { stop(); return; }
      const exit = ease((elapsed - 4750) / 600);
      const logo = ease((elapsed - 3300) / 450);
      context.clearRect(0, 0, width, height);
      context.globalAlpha = 1 - exit;
      context.fillStyle = paper;
      context.fillRect(0, 0, width, height);
      context.fillStyle = halo;
      context.fillRect(0, 0, width, height);

      const collapse = ease((elapsed - 3300) / 450);
      context.fillStyle = lime;
      if (collapse < 1) {
        for (const { x, y, tone, delay, driftX, driftY } of portrait) {
          const entry = ease((elapsed - delay) / 360);
          if (!entry) continue;
          const travel = 1 - entry;
          const offsetX = Math.round(driftX * travel) * pitch;
          const offsetY = Math.round(driftY * travel) * pitch;
          context.globalAlpha = entry * (1 - collapse) * (.36 + tone * .58);
          context.fillRect(
            cx + (x - cells / 2) * pitch + offsetX,
            cy + (y - cells / 2) * pitch * (1 - collapse * .78) + offsetY,
            pitch * .88,
            pitch * .88,
          );
        }
      }
      context.globalAlpha = .12 * (1 - collapse) * (1 - exit);
      for (let y = 0; y < height; y += 7) context.fillRect(0, y, width, 1);

      if (logo > 0) {
        const opacity = (1 - exit) * logo;
        context.save();
        context.translate(cx - 205 * lockupScale, cy - 45 * lockupScale);
        context.scale(lockupScale, lockupScale);

        context.save();
        context.translate(0, 4);
        context.scale(.43, .43);
        context.globalAlpha = opacity;
        context.fillStyle = brandAccent;
        context.fill(layerPaths[0]);
        context.fillStyle = ink;
        context.fill(layerPaths[1]);
        context.globalAlpha = opacity * .65;
        context.fillStyle = brandAccent;
        context.fill(layerPaths[2]);
        context.restore();

        context.translate(125, 11);
        context.globalAlpha = opacity;
        context.fillStyle = ink;
        for (const path of letterPaths) context.fill(path, "evenodd");
        context.fillStyle = brandAccent;
        context.fill(periodPath);
        context.restore();
      }
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    }

    function play() {
      if (cancelled || !element) return;
      if (photo.naturalWidth && sampler) {
        sampler.drawImage(photo, 0, 0, cells, cells);
        const { data } = sampler.getImageData(0, 0, cells, cells);
        const luma = (x: number, y: number) => {
          const offset = (y * cells + x) * 4;
          return (data[offset] * .2126 + data[offset + 1] * .7152 + data[offset + 2] * .0722) / 255;
        };
        for (let y = 0; y < cells; y++) {
          for (let x = 0; x < cells; x++) {
            const rank = y * cells + x;
            const value = luma(x, y);
            const edge = Math.abs(value - luma(Math.max(0, x - 1), y)) + Math.abs(value - luma(x, Math.max(0, y - 1)));
            const tone = Math.min(1, Math.max(0, .5 + (value - .5) * 1.15 + edge * .4));
            if (tone > (ordered[(y % 4) * 4 + x % 4] + .5) / 16 && random(rank) < .96) {
              portrait.push({
                x, y, tone,
                delay: Math.floor(y / 5) * 5 / cells * 330 + random(rank + 17) * 110,
                driftX: (random(rank * 3 + 11) - .5) * (compact ? 20 : 34),
                driftY: -4 - random(rank * 3 + 12) * (compact ? 14 : 24),
              });
            }
          }
        }
      }
      element.dataset.running = "";
      draw(performance.now());
    }
    photo.onload = play;
    photo.onerror = play;
    photo.src = "/portraits/contact-rugby.webp";
    const loadDeadline = window.setTimeout(() => {
      if (!frame && !start) stop();
    }, 1500);
    reduced.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    document.addEventListener("focusin", stop, { once: true });
    window.addEventListener("resize", stop, { once: true });
    document.addEventListener("pointerdown", stop, { passive: true, once: true });
    document.addEventListener("keydown", onKey);
    return () => {
      stop();
      window.clearTimeout(loadDeadline);
      photo.onload = photo.onerror = null;
      reduced.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
      document.removeEventListener("focusin", stop);
      window.removeEventListener("resize", stop);
      document.removeEventListener("pointerdown", stop);
      document.removeEventListener("keydown", onKey);
    };
  }, [replays]);

  return <button type="button" className={s.replayIntro} onClick={() => setReplays(value => value + 1)}>Play intro</button>;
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
    let pointerUntil = 0;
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
      if (pulse && time - pulse.start >= 580) pulse = null;
      const sweep = canAnimate && elapsed < (mobile ? 1850 : 2200);
      const following = canAnimate && pointer !== null && time < pointerUntil;
      const animate = sweep || following || (canAnimate && pulse !== null);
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
          if (following && pointer) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 94 && distance > 0) {
              const push = 17 * (1 - distance / 94) ** 2;
              x += dx / distance * push;
              y += dy / distance * push;
            }
          }
          let ripple = 0;
          if (pulse && canAnimate) {
            const age = time - pulse.start;
            const dx = x - pulse.x;
            const dy = y - pulse.y;
            const distance = Math.hypot(dx, dy);
            ripple = Math.max(0, 1 - Math.abs(distance - age * .48) / 32) * (1 - ease(age / 580));
            if (distance > 0) {
              x += dx / distance * ripple * 9;
              y += dy / distance * ripple * 9;
            }
          }
          const signal = sweep && tone ? (x / width + y / height - elapsed * .00048) % 1 : 0;
          context.globalAlpha = Math.min(1, dot.weight * (signal > .03 && signal < .075 ? .55 : 1) + ripple * .65);
          const size = tone ? (mobile ? 2.35 + ripple * .95 : 2.15) : 1.45;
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
      const step = mobile ? 5 : 6;
      const artwork = mobile ? Math.min(width * .93, height * 2.45) : Math.min(width * .58, height * 1.14);
      const left = mobile ? (width - artwork) / 2 : width - artwork * .92;
      const top = mobile ? height / 2 - artwork * .43 : height * .015;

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
            delay: seed * (mobile ? 280 : 520),
            tone: branch ? 1 : 0,
            weight: branch ? fade * (mobile ? .94 : .92) : .55,
          });
        }
      }
      refresh();
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduced.matches || paused || !visible) return;
      const bounds = element.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      pointerUntil = performance.now() + 140;
      if (!frame) frame = requestAnimationFrame(draw);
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
