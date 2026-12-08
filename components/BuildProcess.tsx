"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Braces, Database, Server } from "lucide-react";
import { resolveRequest } from "@/data/requestPlayground";
import s from "./BuildProcess.module.css";

const question = "Show pending orders";
const sample = resolveRequest(question);

const steps = [
  {
    id: "shape-interface", layer: "Interface", icon: Braces, title: "Start with a question.",
    detail: "Give people a clear place to ask for what they need. Show that the request is running, and make the result or error easy to act on.",
    action: "Explore selected work", href: "#projects",
  },
  {
    id: "connect-api", layer: "API", icon: Server, title: "Check the request.",
    detail: "Turn the question into a query and check it before execution. The ERP assistant allows read-only queries and gives the interface a clear reason when it blocks one.",
    action: "Open the ERP playground", href: "#experience",
  },
  {
    id: "trace-data", layer: "Data", icon: Database, title: "Return the records.",
    detail: "Filter the matching rows and send them back in a format the interface can render. The playground uses fictional orders to show that round trip.",
    action: "Try the sample question", href: "#erp-question",
  },
] as const;

export default function BuildProcess() {
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const jump = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const root = section.current;
    const sticky = stage.current;
    if (!root || !sticky) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let hashFrame = 0;
    const scrollRange = () => Math.max(1, root.offsetHeight - window.innerHeight);

    const update = () => {
      frame = 0;
      if (!root.hasAttribute("data-scrub")) return;
      const progress = Math.max(0, Math.min(1, -root.getBoundingClientRect().top / scrollRange()));
      root.style.setProperty("--trace-progress", String(progress));
      setActive(Math.round(progress * (steps.length - 1)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = () => {
      const hintSpace = root.hasAttribute("data-scrub") ? 0 : 48;
      const fits = motion.matches && sticky.offsetHeight + hintSpace + 105 <= window.innerHeight;
      root.toggleAttribute("data-scrub", fits);
      if (fits) {
        root.style.setProperty("--trace-min-spacer", `${Math.max(0, window.innerHeight + 110 - sticky.offsetHeight)}px`);
      } else {
        root.style.removeProperty("--trace-min-spacer");
      }
      schedule();
    };
    const goTo = (index: number) => {
      setActive(index);
      if (!root.hasAttribute("data-scrub")) return;
      const top = window.scrollY + root.getBoundingClientRect().top;
      window.scrollTo({ top: top + scrollRange() * index / (steps.length - 1), behavior: "instant" });
    };
    const selectFromHash = () => {
      const index = steps.findIndex(step => location.hash === `#${step.id}`);
      if (index < 0) return;
      cancelAnimationFrame(hashFrame);
      hashFrame = requestAnimationFrame(() => goTo(index));
    };

    jump.current = goTo;
    const dimensions = new ResizeObserver(resize);
    dimensions.observe(sticky);
    resize();
    selectFromHash();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("hashchange", selectFromHash);
    motion.addEventListener("change", resize);
    return () => {
      dimensions.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(hashFrame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("hashchange", selectFromHash);
      motion.removeEventListener("change", resize);
      delete root.dataset.scrub;
      root.style.removeProperty("--trace-progress");
      root.style.removeProperty("--trace-min-spacer");
      jump.current = () => {};
    };
  }, []);

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = steps.length - 1;
    const destinations: Record<string, number> = {
      ArrowLeft: (index + last) % steps.length,
      ArrowRight: (index + 1) % steps.length,
      Home: 0,
      End: last,
    };
    const next = destinations[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    jump.current(next);
    tabs.current[next]?.focus({ preventScroll: true });
  }

  return <section className={s.process} id="process" aria-labelledby="process-title" ref={section}>
    <div className={s.shell}>
      <div className={s.stage} ref={stage}>
        <header className={s.heading}>
          <h2 id="process-title">How I build.</h2>
          <p>Follow one ERP request from the interface to the database and back.</p>
        </header>
        <div className={s.trace}>
          <div role="tablist" aria-label="Request stages" className={s.tabs}>
            {steps.map(({ id, layer, icon: Icon }, index) => <button key={id} type="button"
              role="tab" id={id} aria-controls={`${id}-panel`} aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              ref={button => { tabs.current[index] = button; }}
              onClick={() => jump.current(index)} onKeyDown={event => handleKeys(event, index)}>
              <Icon size={17} aria-hidden="true" />{layer}
              {index < steps.length - 1 && <ArrowRight className={s.connector} size={14} aria-hidden="true" />}
            </button>)}
          </div>
          <div className={s.panels}>
            {steps.map(({ id, title, detail, action, href }, index) => <div key={id}
              role="tabpanel" id={`${id}-panel`} aria-labelledby={id} hidden={active !== index}
              inert={active !== index} className={s.panel}>
              <div className={s.copy}>
                <h3>{title}</h3>
                <p>{detail}</p>
                <a href={href}>{action}<ArrowUpRight size={15} aria-hidden="true" /></a>
              </div>
              <div className={s.artifact}>
                {index === 0 && <>
                  <p className={s.artifactLabel}>Sample input</p>
                  <blockquote>{question}<span aria-hidden="true">_</span></blockquote>
                </>}
                {index === 1 && <>
                  <p className={s.artifactLabel}>Generated SQL · read-only</p>
                  <pre><code>{sample?.sql}</code></pre>
                </>}
                {index === 2 && <>
                  <p className={s.artifactLabel}>Sample result · {sample?.rows.length} records</p>
                  <table>
                    <thead><tr><th scope="col">Order</th><th scope="col">Status</th></tr></thead>
                    <tbody>{sample?.rows.map(row => <tr key={row.id}><td>{row.id}</td><td>{row.status}</td></tr>)}</tbody>
                  </table>
                </>}
              </div>
            </div>)}
          </div>
          <div className={s.progress} aria-hidden="true"><div /></div>
        </div>
        <p className={s.scrollHint}><ArrowDown size={14} aria-hidden="true" />Scroll to follow the request</p>
      </div>
    </div>
  </section>;
}
