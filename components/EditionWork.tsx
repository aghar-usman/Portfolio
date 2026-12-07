"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from "lucide-react";
import { projects } from "@/data";
import { Asciify } from "./canvasui/Asciify";
import s from "./PortfolioEdition.module.css";

const previews = [
  { src: "/suen-studio-preview.jpg", alt: "SU·EN Studio architecture portfolio homepage", width: 1600, height: 1000 },
  { src: "/portfolio-landing.webp", alt: "AUKT landing page with green pixel traces and the From interface to database headline", width: 1200, height: 683 },
] as const;

export default function SelectedWork() {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const swiped = useRef(false);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const indexButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const project = projects[active];
  const preview = previews[active];

  function step(direction: number) {
    setActive(index => (index + direction + projects.length) % projects.length);
  }

  return <section id="projects" className={s.work} aria-labelledby="edition-work">
    <div className={s.shell}>
      <div className={s.workHead}>
        <div><p className={s.byline}>Project index</p><h2 id="edition-work">Selected <em>work.</em></h2></div>
        <div className={s.projectControls}>
          <button type="button" onClick={() => step(-1)} aria-label="Previous project"><ArrowLeft size={20} aria-hidden="true" /></button>
          <span aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
          <button type="button" onClick={() => step(1)} aria-label="Next project"><ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      </div>
      <ul className={s.projectIndex} aria-label="Select a project">
        {projects.map((item, index) => <li key={item.name}><button
          type="button"
          ref={button => { indexButtons.current[index] = button; }}
          aria-pressed={index === active}
          onClick={() => setActive(index)}
          onKeyDown={event => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const last = projects.length - 1;
            const next = event.key === "Home" ? 0 : event.key === "End" ? last :
              (index + (event.key === "ArrowRight" ? 1 : -1) + projects.length) % projects.length;
            setActive(next);
            indexButtons.current[next]?.focus();
          }}
        ><span aria-hidden="true">0{index + 1}</span>{item.name}</button></li>)}
      </ul>
      <p className="sr-only" role="status">{project.name}, project {active + 1} of {projects.length}</p>
      <article className={s.project} aria-labelledby="current-project">
        <div className={s.projectStage}>
          <div className={s.projectDeck}
            onPointerDown={event => {
              swiped.current = false;
              if (event.pointerType !== "touch") return;
              gesture.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
            }}
            onPointerCancel={() => { gesture.current = null; }}
            onPointerUp={event => {
              const start = gesture.current;
              gesture.current = null;
              if (start?.id !== event.pointerId) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5) {
                swiped.current = true;
                step(dx < 0 ? 1 : -1);
              }
            }}>
            <Asciify
              className={s.deckInk}
              style={{ position: "absolute" }}
              source="gradient"
              colors={["#466954", "#84ad75", "#d3eba7"]}
              background="#18241d"
              characters=" .:+01#"
              cellSize={13}
              radius={92}
              trail={0.55}
              glow={0}
              flicker={0}
              grain={0}
              veil={0}
              click="wave"
            />
            {preview ? <button type="button" key={project.name} className={s.deckCard}
                aria-label={`Enlarge ${project.name} preview`}
                onClick={event => {
                  if (event.detail > 0 && swiped.current) return;
                  dialog.current?.showModal();
                }}>
                <Image src={preview.src} alt="" draggable={false} fill sizes="(max-width: 760px) 78vw, 44vw" />
              </button> : <div className={s.deckCard} aria-hidden="true">
                <span className={s.projectArtwork}><span>AgriLeaf</span><small>Plant health / Soil readings</small></span>
              </div>}
          </div>
          <div className={s.stageCaption}>
            <span className={s.stageHint}>Move across the pixels</span>
            {preview && <button className={s.stageZoom} type="button" onClick={() => dialog.current?.showModal()}>
              <Maximize2 size={15} aria-hidden="true" /> Enlarge preview
            </button>}
            <span className={s.stageTouchHint}>Swipe to browse</span>
          </div>
        </div>
        <div key={project.name} className={s.projectCopy}>
          <p className={s.byline}>{project.period}</p>
          <h3 id="current-project">{project.name}</h3>
          <p>{project.tagline}</p>
          <ul className={s.tech}>{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
          <details className={s.projectDetails}><summary>How I built it</summary><ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul></details>
          <div className={s.actions}>
            {project.live && !project.currentPage && <a className={s.primary} href={project.live} target="_blank" rel="noreferrer">Visit website <ArrowUpRight size={16} aria-hidden="true" /></a>}
            {project.github && <a className={s.textLink} href={project.github} target="_blank" rel="noreferrer">View on GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
        </div>
      </article>
      {preview && <dialog className={s.previewDialog} ref={dialog} data-lenis-prevent aria-labelledby="preview-title" onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <form method="dialog"><strong id="preview-title">{project.name} preview</strong><button type="submit"><X size={16} aria-hidden="true" /> Close</button></form>
        <Image src={preview.src} alt={preview.alt} width={preview.width} height={preview.height} sizes="(max-width: 1100px) 100vw, 1100px" />
      </dialog>}
    </div>
  </section>;
}
