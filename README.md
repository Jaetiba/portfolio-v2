# Nifemi Adetiba — Product design portfolio

The index at `/` links directly to three projects and three teardowns. Each reading page under `/work` uses the same content as its museum counterpart. Edit the introduction, availability and contact details in `content/site.ts`.

Visit `/museum` and open **Menu** to explore four animated posters for Retour, Zenvyra, Looksie and Teardowns. The menu also includes the CV download, booking link and contact details.

## Run locally

Use Node.js 22 (see `.nvmrc`) and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The initial build needs network access for Google Fonts. The home page requires no API key.

## Checks

Every pull request and push to `main` runs Typecheck, Lint and Build in the `checks` job. The build needs no secrets. To run the same checks locally with Node.js 22, use

```sh
npm ci
npm run typecheck
npm run lint
npm run build
```

## Browser checks

```sh
npm run build
npm run check
```

The browser checks require Google Chrome. The script starts a production server on port 3189, runs Playwright and axe-core at desktop and mobile sizes, then shuts down the server. It checks portrait interaction, headline alignment, menu focus and scroll restoration, card playback and reduced motion.

Run `npm start` after building to preview the production site manually.

## Project guide

| Area | Files |
| --- | --- |
| Index and reading pages | `app/page.tsx`, `app/work/ReadingPage.tsx` |
| Entrance and scroll progress | `app/museum/page.tsx`, `app/Hero.tsx`, `app/progress.ts` |
| SVG portrait reveal | `app/LiquidPortrait.tsx`, `public/nifemi-portrait-{bw,colour}.jpg` |
| Navigation and contact links | `app/Nav.tsx`, `app/usePageMenu.ts` |
| Wing posters and GSAP timelines | `app/WingCards.tsx`, `app/wingAnimations.ts` |
| Shared controls and design tokens | `app/Buttons.tsx`, `app/globals.css` |
| CV download | [Nifemi_Adetiba_CV.pdf](public/Nifemi_Adetiba_CV.pdf) |

Keep the two portrait images aligned at 1440 × 1800 pixels. If the CV filename changes, update the shared download link in `content/site.ts`.

## Hallway and case studies

At `/museum`, scroll past the entrance to explore the four doors in `app/hallway`. Use the arrow keys to look around or select a wing from the menu.

The three project galleries and the redesign studio live under `app/wings`. The six case studies share the wall layout, exhibit frames and Doherty guide in `app/gallery`. Edit the typed studies in `content/wings` and `content/teardowns`. Missing copy and exhibits are marked TODO.

To enable live answers, set `GROQ_API_KEY` in an untracked `.env.local` file or in the deployment environment. Optionally set `GROQ_MODEL` to override the server default. Keep these settings server-side.
