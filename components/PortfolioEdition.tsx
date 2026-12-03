import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { contact, profile } from "@/data";
import { LayerExplorer, PortfolioHeader } from "./PortfolioControls";
import { PixelField, PixelOpener } from "./PortfolioGraphics";
import SelectedWork from "./EditionWork";
import BuildProcess from "./BuildProcess";
import StackExplorer from "./StackExplorer";
import SmoothScroll from "./SmoothScroll";
import ExperienceLab from "./ExperienceLab";
import EducationContact from "./EducationContact";
import s from "./PortfolioEdition.module.css";

export default function Portfolio() {
  return <div className={s.edition}>
    <SmoothScroll nativeAnchors />
    <canvas id="aukt-opener" className={s.pixelIntro} aria-hidden="true" />
    <a className="skip" href="#main">Skip to content</a>

    <PortfolioHeader />
    <main id="main" tabIndex={-1}>
      <section id="about" className={s.hero} aria-labelledby="edition-title">
        <PixelField />
        <div className={s.shell}>
          <div className={s.masthead}><span>{profile.roles[0]}</span><span>{profile.location}</span></div>
          <div className={s.heroGrid}>
            <div className={s.intro}>
              <p className={s.byline + " " + s.author}><Image src="/portraits/edition-portrait.webp" alt="" width={36} height={36} />{profile.name}</p>
              <h1 id="edition-title"><span>From interface</span>{" "}<span>to <em>database.</em></span></h1>
              <p className={s.lead}>{profile.intro}</p>
              <div className={s.actions}>
                <a className={s.primary} href="#projects">Explore my work <ArrowDown size={17} aria-hidden="true" /></a>
                <a className={s.textLink} href={contact.resume} target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <div className={s.visual}>

              <div className={s.mobileFieldSpace} data-mobile-pixel-stage aria-hidden="true"><span>Tap the pixels</span></div>
              <LayerExplorer />
            </div>
          </div>
          <div className={s.heroFoot}><PixelOpener /><a href="#experience">Try the Text-to-SQL demo <ArrowUpRight size={15} aria-hidden="true" /></a></div>
        </div>
      </section>
      <SelectedWork />
      <BuildProcess />
      <StackExplorer />
      <ExperienceLab />
      <EducationContact />
    </main>
  </div>;
}
