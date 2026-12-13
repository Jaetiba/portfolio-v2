# Nifemi Adetiba — Product design portfolio

A museum-inspired portfolio built with Next.js App Router, TypeScript and CSS Modules. The entrance pairs an animated headline with a monochrome portrait. Move the pointer over the portrait or tap it to reveal the colour photograph.

Open **Menu** to explore four animated posters for Retour, Zenvyra, Looksie and Teardowns. The menu also includes the CV download, booking link and contact details.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The initial build needs network access for Google Fonts. The home page requires no API key.

## Build and test

```sh
npm run build
npm run check
```

The browser checks require Google Chrome. The script starts a production server on port 3189, runs Playwright and axe-core at desktop and mobile sizes, then shuts down the server. It checks portrait interaction, headline alignment, menu focus and scroll restoration, card playback and reduced motion.

Run `npm start` after building to preview the production site manually.

## Project guide

| Area | Files |
| --- | --- |
| Entrance and scroll progress | `app/page.tsx`, `app/Hero.tsx`, `app/progress.ts` |
| SVG portrait reveal | `app/LiquidPortrait.tsx`, `public/nifemi-portrait-{bw,colour}.jpg` |
| Navigation and contact links | `app/Nav.tsx`, `app/usePageMenu.ts` |
| Wing posters and GSAP timelines | `app/WingCards.tsx`, `app/wingAnimations.ts` |
| Shared controls and design tokens | `app/Buttons.tsx`, `app/globals.css` |
| CV download | [Nifemi_Adetiba_CV.pdf](public/Nifemi_Adetiba_CV.pdf) |

Keep the two portrait images aligned at 1440 × 1800 pixels. If the CV filename changes, update the shared download link in `app/Nav.tsx`.

## Hallway and case studies

The four posters currently link to the empty `#hallway` section. The future 3D hallway can use `useEntranceProgress()` to follow the entrance transition from 0 to 1.

The case-study layout at `app/work/[slug]/layout.tsx` includes Doherty, a guide that answers questions using the portfolio notes in `app/api/doherty/doherty-context.md`. Individual case-study pages are still to come.

To enable live answers, set `GROQ_API_KEY` in an untracked `.env.local` file or in the deployment environment. Optionally set `GROQ_MODEL` to override the server default. Keep these settings server-side.
