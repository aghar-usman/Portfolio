# AUKT. — Developer Portfolio

Aghar Usman K T’s portfolio: React interfaces, Python APIs, and the work that connects them.

[Visit the portfolio](https://aghar-portfolio.vercel.app/) · [LinkedIn](https://linkedin.com/in/aghar-usmankt) · [GitHub](https://github.com/aghar-usman)

## Inside the site

- **Introduction:** a pixel opener, responsive particle field, and light/dark themes.
- **Selected work:** SU·EN Studio, this portfolio, and AgriLeaf Pro, shown in an interactive project deck.
- **Process:** a scroll-linked dial follows Interface, API, and Data.
- **Skills:** a rotating wireframe with selectable technologies, logos, and practical examples.
- **Experience:** Team Thai internship details and an interactive journey from a plain-English question to SQL and a result.
- **Education:** degree, coursework, achievement, and languages.
- **Contact:** email, résumé, LinkedIn, and GitHub.

The ERP playground uses **fictional records and deterministic local rules**. It does not access Team Thai systems, execute SQL, or call a live language model.

## Stack

Next.js 16 App Router · React 19 · TypeScript · CSS Modules · Lenis · Motion · Lucide and React Icons.

Abril Fatface is used for large headings and Archivo for reading and interface text. The homepage palette uses warm sage, deep pine, and lime. Its theme tokens live at the top of `app/globals.css`.

## Run locally

Requires a Node.js version supported by the installed Next.js release.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
npm run lint
npx tsc --noEmit
node --test tests/request-playground.test.mjs
```

The request tests use Node’s native TypeScript support; use Node 22.18+ or a current supported release. For a webpack build, run `npm run build -- --webpack`.

## Project map

| Location | Purpose |
| --- | --- |
| `data/index.ts` | Profile, projects, education, and contact information |
| `data/requestPlayground.ts` | Local request simulation and sample orders |
| `components/PortfolioEdition.tsx` | Homepage composition |
| `components/PortfolioGraphics.tsx` | Pixel opener and responsive hero artwork |
| `components/EditionWork.tsx` | Rotating project deck and previews |
| `components/StackExplorer.tsx` | Wireframe tool navigator |
| `components/BuildProcess.tsx` | Scroll-linked process dial |
| `components/ExperienceLab.tsx` | Interactive ERP walkthrough |
| `components/EducationContact.tsx` | Education and contact |
| `app/globals.css` | Homepage light/dark palette and type tokens |
| `app/design-tokens.css` | Shared layout, focus, and timing tokens |
| `public/portraits/` | Full-resolution portrait assets |
| `DESIGN.md` | Visual and interaction conventions |

## Interaction and accessibility

Native links and buttons, keyboard focus indicators, labeled icon controls, mobile menu Escape handling, and live feedback support the main flows. System reduced-motion preferences bypass expressive transitions and smooth scrolling. Touch scrolling stays native. The illustrated portrait variants are available in the hero preview.

## Credits

See [THIRD_PARTY_CREDITS.md](THIRD_PARTY_CREDITS.md) for interaction sources. Technology marks come from Simple Icons and Remix Icon. Project imagery, studio identity, and third-party marks remain the property of their respective owners.
