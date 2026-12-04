"use client";

import { useEffect, useRef, useState } from "react";
import ProcessSignal from "./ProcessSignal";
import { Link001 } from "./ui/skiper-ui/skiper40";
import { BlurReveal } from "./ui/blur-reveal";
import s from "./BuildProcess.module.css";

const steps = [
  { id: "shape-interface", name: "Shape the interface", layer: "Interface", detail: "I start with the task someone needs to finish. Then I build the screens, loading states, and feedback that make the path clear.", example: "Explore selected work", href: "#projects", technology: "React · Next.js" },
  { id: "connect-api", name: "Connect the API", layer: "API", detail: "I turn that action into a request. Validation, predictable responses, and clear errors help the interface handle successful and failed requests.", example: "Explore the ERP request demo", href: "#experience", technology: "Python · Flask" },
  { id: "trace-data", name: "Trace the data", layer: "Data", detail: "I follow the request down to the records and back. In the ERP assistant, that meant checking read-only queries and loading records in batches.", example: "Follow a sample query", href: "#erp-question", technology: "SQL · PostgreSQL" },
];

export default function BuildProcess() {
  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const wheel = useRef<SVGGElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    const panel = stage.current;
    const track = list.current;
    if (!items.length || !panel || !track) return;
    const desktop = window.matchMedia("(min-width: 921px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (desktop.matches) {
        const first = items[0].getBoundingClientRect().top;
        const interval = items[1].getBoundingClientRect().top - first;
        const anchorInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 84;
        const progress = Math.max(0, Math.min(items.length - 1, (anchorInset - first) / Math.max(1, interval)));
        wheel.current?.setAttribute("transform", "rotate(" + (-progress * 36) + ")");
        setActive(Math.round(progress));
        return;
      }
      const readingLine = Math.max(151, window.innerHeight * .39);
      const current = items.findIndex(item => {
        const bounds = item.getBoundingClientRect();
        return bounds.top <= readingLine && bounds.bottom > readingLine;
      });
      if (current !== -1) setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const syncMode = () => {
      track.parentElement?.toggleAttribute("data-dial", desktop.matches);
      schedule();
    };
    syncMode();
    const linkedChapter = items.find(item => "#" + item.id === window.location.hash);
    if (desktop.matches && linkedChapter) {
      linkedChapter.scrollIntoView({ behavior: "instant" });
    }
    desktop.addEventListener("change", syncMode);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      desktop.removeEventListener("change", syncMode);
      track.parentElement?.removeAttribute("data-dial");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const chapter = steps[active];
  const navigation = <nav className={s.chapterNav} data-step={active} aria-label="Build walkthrough">
    {steps.map(({ id, layer }, index) => <a key={id} href={"#" + id} aria-current={active === index ? "step" : undefined}>{layer}</a>)}
  </nav>;

  return <section className={s.process} id="process" aria-labelledby="process-title">
    <div className={s.shell}>
      <header className={s.heading}>
        <BlurReveal id="process-title">How I build.</BlurReveal>
        <BlurReveal as="p" stagger={16}>A request starts in the interface, runs through an API, and comes back with an answer.</BlurReveal>
      </header>
      <div className={s.body}>
        <div className={s.stage} ref={stage}>
          <div className={s.stageDial} aria-hidden="true">
            <svg viewBox="0 0 170 360">
              <g transform="translate(-45 180)">
                <circle className={s.orbit} r="174" />
                <g ref={wheel}>
                  {Array.from({ length: 27 }, (_, index) => <line key={index} x1="162" x2={index % 6 === 0 ? 172 : 167} transform={"rotate(" + ((index - 12) * 6) + ")"} />)}
                  {steps.map(({ id }, index) => <g key={id} transform={"rotate(" + (index * 36) + ")"} data-active={index === active}>
                    <circle cx="174" r="4" />
                    <text x="188" y="5">0{index + 1}</text>
                  </g>)}
                </g>
              </g>
              <path className={s.indexMark} d="M140 176l-5 4 5 4Z" />
            </svg>
          </div>
          <article className={s.stageCopy}>
            <div key={chapter.id} className={s.chapterCopy}>
              <p className={s.meta}>{chapter.layer} · {chapter.technology}</p>
              <h3>{chapter.name}.</h3>
              <p>{chapter.detail}</p>
            </div>
            <Link001 href={chapter.href}>{chapter.example}</Link001>
          </article>
          <div className={s.stageGraphic} aria-hidden="true">
            <p className={s.counter}>0{active + 1} / 0{steps.length}</p>
            <ProcessSignal className={s.signal} active={active} />
          </div>
          {navigation}
        </div>
        <div className={s.sticky}>
          <div className={s.diagram} aria-hidden="true">
            <div className={s.dial}>
              {steps.map(({ layer }, index) => <span key={layer} data-active={index === active}><i />0{index + 1}</span>)}
            </div>
            <ProcessSignal className={s.signal} active={active} />
            <span className={s.counter}>0{active + 1} / 0{steps.length}</span>
          </div>
          {navigation}
        </div>
        <ol className={s.steps} ref={list}>
          {steps.map(({ id, name, detail, technology, href, example }, index) => <li key={id} id={id}>
            <article>
              <p className={s.meta}><b aria-hidden="true">0{index + 1}</b>{technology}</p>
              <h3>{name}.</h3>
              <div className={s.stepArtwork} aria-hidden="true">
                <span className={s.artIndex}>0{index + 1} / 0{steps.length}</span>
                <ProcessSignal className={s.signal} active={index} />
              </div>
              <p>{detail}</p>
              <Link001 href={href}>{example}</Link001>
            </article>
          </li>)}
        </ol>
      </div>
    </div>
  </section>;
}
